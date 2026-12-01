// Turns stored attendance events into SMS, applying the rules in
// docs/use-cases/attendance-sms-notifications.md (sections 4-6).
import type { Config, Direction } from './config.ts';
import { isGranted, type AttendanceEvent } from './hct/events.ts';
import type { HctApi } from './hct/client.ts';
import { log, maskPhone } from './log.ts';
import { SmsError, type SmsProvider } from './sms/provider.ts';
import { normalizePhone, renderTemplate, toGsm7, gsm7Segments } from './sms/text.ts';
import type { InboxRow, Store } from './store.ts';

const PHONE_CACHE_MS = 24 * 3600 * 1000;
const MAX_ATTEMPTS = 5;
const BACKOFF_MS = [30_000, 120_000, 300_000, 600_000];

export type Outcome =
  | { status: 'SENT'; smsId: string }
  | { status: 'SKIPPED'; reason: string }
  | { status: 'FAILED'; reason: string }
  | { status: 'RETRY'; reason: string; at: number };

type Decision = { direction: Direction } | { skip: string };

export class Processor {
  private cfg: Config;
  private store: Store;
  private hct: HctApi | null;
  private sms: SmsProvider;
  private now: () => number;

  constructor(deps: { cfg: Config; store: Store; hct: HctApi | null; sms: SmsProvider; now?: () => number }) {
    this.cfg = deps.cfg;
    this.store = deps.store;
    this.hct = deps.hct;
    this.sms = deps.sms;
    this.now = deps.now ?? Date.now;
  }

  /** Local calendar day of an instant in the site's time zone, e.g. "2026-12-01". */
  dayOf(ms: number): string {
    return new Date(ms).toLocaleDateString('en-CA', { timeZone: this.cfg.siteTimeZone });
  }

  private decideDirection(e: AttendanceEvent): Decision {
    // Mark the person as seen today for every event, so the first-swipe fallback below
    // also accounts for earlier swipes that did carry an attendance status.
    const firstOfDay = this.store.claimFirstSwipe(e.personId, this.dayOf(e.occurredAt), e.occurredAt);
    switch (e.attendanceStatus) {
      case 1: return { direction: 'IN' };
      case 2: return { direction: 'OUT' };
      case 3: case 4: case 5: case 6: return { skip: `attendance_status_${e.attendanceStatus}` };
    }
    const mapped = this.cfg.deviceDirections[e.deviceSerial] ?? this.cfg.deviceDirections[e.cardReaderId];
    if (mapped) return { direction: mapped };
    if (this.cfg.fallbackDirection === 'first-swipe-in') {
      return firstOfDay ? { direction: 'IN' } : { skip: 'not_first_swipe_of_day' };
    }
    return { skip: 'no_direction' };
  }

  private async resolvePhone(e: AttendanceEvent): Promise<string | null> {
    const fromEvent = normalizePhone(e.phone, this.cfg.defaultCountryCode);
    if (fromEvent) return fromEvent;
    if (!e.personId) return null;
    const cached = this.store.cachedPhone(e.personId, PHONE_CACHE_MS, this.now());
    if (cached !== undefined) return cached;
    if (!this.hct) return null;
    const data = await this.hct.call<{ personInfo?: { phone?: string } }>('/api/hccgw/person/v1/persons/get', { personId: e.personId });
    const phone = normalizePhone(data?.personInfo?.phone, this.cfg.defaultCountryCode);
    this.store.cachePhone(e.personId, phone, this.now());
    return phone;
  }

  buildMessage(e: AttendanceEvent, direction: Direction): string {
    const tz = this.cfg.siteTimeZone;
    const d = new Date(e.occurredAt);
    const vars = {
      firstName: e.firstName || 'there',
      lastName: e.lastName,
      fullName: [e.firstName, e.lastName].filter(Boolean).join(' ') || 'there',
      site: this.cfg.siteNames[e.deviceSerial] || e.areaName || e.deviceName || 'work',
      time: d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }),
      date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: tz }),
    };
    return toGsm7(renderTemplate(direction === 'IN' ? this.cfg.templateIn : this.cfg.templateOut, vars));
  }

  /** Decides and (if appropriate) sends the SMS for one inbox row, then records the outcome. */
  async process(row: InboxRow): Promise<Outcome> {
    const outcome = await this.evaluate(row);
    const e = row.event;
    if (outcome.status === 'RETRY') this.store.retryLater(row.key, row.attempts + 1, outcome.at, outcome.reason);
    else if (outcome.status === 'SENT') this.store.finish(row.key, 'SENT', { smsId: outcome.smsId });
    else this.store.finish(row.key, outcome.status, { detail: outcome.reason });
    log.info('event processed', { key: row.key, personId: e.personId, eventType: e.eventType, attendanceStatus: e.attendanceStatus, ...outcome });
    return outcome;
  }

  private async evaluate(row: InboxRow): Promise<Outcome> {
    const e = row.event;
    const now = this.now();
    const age = now - e.occurredAt;

    if (e.authResult !== 1) return { status: 'SKIPPED', reason: 'auth_not_successful' };
    if (!isGranted(e.eventType)) return { status: 'SKIPPED', reason: `event_type_${e.eventType}_not_granted` };
    if (!e.personId) return { status: 'SKIPPED', reason: 'no_person' };
    if (!e.live && age > this.cfg.staleEventMs) return { status: 'SKIPPED', reason: 'stale_offline_event' };
    if (age > this.cfg.maxSmsDelayMs) return { status: 'SKIPPED', reason: 'too_old' };

    let direction = row.direction;
    if (!direction) {
      const d = this.decideDirection(e);
      if ('skip' in d) return { status: 'SKIPPED', reason: d.skip };
      direction = d.direction;
      this.store.setDirection(row.key, direction);
    }

    if (now - this.store.lastSent(e.personId, direction) < this.cfg.cooldownMs) return { status: 'SKIPPED', reason: 'cooldown' };
    const day = this.dayOf(e.occurredAt);
    if (this.store.dailyCount(e.personId, day) >= this.cfg.maxSmsPerPersonPerDay) return { status: 'SKIPPED', reason: 'daily_cap' };

    let phone: string | null;
    try {
      phone = await this.resolvePhone(e);
    } catch (err) {
      return this.retryOrFail(row, `phone_lookup_failed: ${(err as Error).message}`, true);
    }
    if (!phone) return { status: 'SKIPPED', reason: 'no_phone' };

    const text = this.buildMessage(e, direction);
    if (gsm7Segments(text) > 1) log.warn('SMS longer than one segment', { key: row.key, length: text.length });

    try {
      const r = await this.sms.send(phone, text, row.key);
      this.store.recordSent(e.personId, day, direction, now);
      log.info('sms sent', { key: row.key, provider: this.sms.name, to: maskPhone(phone), direction, messageId: r.messageId });
      return { status: 'SENT', smsId: r.messageId };
    } catch (err) {
      const retryable = err instanceof SmsError ? err.retryable : true;
      return this.retryOrFail(row, `sms_failed: ${(err as Error).message}`, retryable);
    }
  }

  private retryOrFail(row: InboxRow, reason: string, retryable: boolean): Outcome {
    const attempt = row.attempts + 1;
    const at = this.now() + (BACKOFF_MS[Math.min(attempt - 1, BACKOFF_MS.length - 1)] ?? 600_000);
    const tooLate = at - row.event.occurredAt > this.cfg.maxSmsDelayMs;
    if (!retryable || attempt >= MAX_ATTEMPTS || tooLate) return { status: 'FAILED', reason };
    log.warn('will retry', { key: row.key, attempt, reason });
    return { status: 'RETRY', reason, at };
  }

  /** Processes every due row once. Returns how many rows were handled. */
  async drain(batch = 20): Promise<number> {
    let handled = 0;
    for (;;) {
      const rows = this.store.due(batch, this.now());
      if (!rows.length) return handled;
      for (const row of rows) {
        try {
          await this.process(row);
        } catch (err) {
          log.error('processing crashed', { key: row.key, error: (err as Error).message });
          this.store.retryLater(row.key, row.attempts + 1, this.now() + 60_000, `crash: ${(err as Error).message}`);
        }
        handled++;
      }
    }
  }
}
