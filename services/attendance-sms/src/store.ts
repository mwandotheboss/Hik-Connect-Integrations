// SQLite persistence (node:sqlite, no dependencies): event inbox + notification log, cool-downs, daily caps, phone cache.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Direction } from './config.ts';
import type { AttendanceEvent } from './hct/events.ts';

export type InboxStatus = 'PENDING' | 'SENT' | 'SKIPPED' | 'FAILED';

export interface InboxRow {
  key: string;
  event: AttendanceEvent;
  status: InboxStatus;
  attempts: number;
  direction: Direction | null;
}

export class Store {
  private db: DatabaseSync;

  constructor(path: string) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS inbox (
        key TEXT PRIMARY KEY,
        event_json TEXT NOT NULL,
        occurred_at INTEGER NOT NULL,
        received_at INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'PENDING',
        attempts INTEGER NOT NULL DEFAULT 0,
        next_attempt_at INTEGER NOT NULL DEFAULT 0,
        person_id TEXT,
        direction TEXT,
        phone TEXT,
        sms_id TEXT,
        detail TEXT,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS inbox_due ON inbox (status, next_attempt_at, occurred_at);
      CREATE TABLE IF NOT EXISTS person_day (
        person_id TEXT NOT NULL, day TEXT NOT NULL, first_seen_at INTEGER NOT NULL, sms_count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (person_id, day)
      );
      CREATE TABLE IF NOT EXISTS cooldown (
        person_id TEXT NOT NULL, direction TEXT NOT NULL, last_sent_at INTEGER NOT NULL,
        PRIMARY KEY (person_id, direction)
      );
      CREATE TABLE IF NOT EXISTS phone_cache (
        person_id TEXT PRIMARY KEY, phone TEXT, fetched_at INTEGER NOT NULL
      );
    `);
  }

  /** Inserts events that haven't been seen before. Returns how many were new. */
  enqueue(events: AttendanceEvent[], now = Date.now()): number {
    const stmt = this.db.prepare(
      `INSERT OR IGNORE INTO inbox (key, event_json, occurred_at, received_at, person_id, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
    );
    let added = 0;
    for (const e of events) added += Number(stmt.run(e.key, JSON.stringify(e), e.occurredAt, now, e.personId, now).changes);
    return added;
  }

  due(limit: number, now = Date.now()): InboxRow[] {
    const rows = this.db
      .prepare(`SELECT key, event_json, status, attempts, direction FROM inbox
                WHERE status = 'PENDING' AND next_attempt_at <= ? ORDER BY occurred_at LIMIT ?`)
      .all(now, limit) as Record<string, unknown>[];
    return rows.map(r => ({
      key: String(r.key),
      event: JSON.parse(String(r.event_json)) as AttendanceEvent,
      status: r.status as InboxStatus,
      attempts: Number(r.attempts),
      direction: (r.direction as Direction | null) ?? null,
    }));
  }

  setDirection(key: string, direction: Direction): void {
    this.db.prepare(`UPDATE inbox SET direction = ?, updated_at = ? WHERE key = ?`).run(direction, Date.now(), key);
  }

  finish(key: string, status: Exclude<InboxStatus, 'PENDING'>, f: { detail?: string; phone?: string; smsId?: string } = {}): void {
    this.db
      .prepare(`UPDATE inbox SET status = ?, detail = ?, phone = COALESCE(?, phone), sms_id = COALESCE(?, sms_id), updated_at = ? WHERE key = ?`)
      .run(status, f.detail ?? null, f.phone ?? null, f.smsId ?? null, Date.now(), key);
  }

  retryLater(key: string, attempts: number, nextAttemptAt: number, detail: string): void {
    this.db
      .prepare(`UPDATE inbox SET attempts = ?, next_attempt_at = ?, detail = ?, updated_at = ? WHERE key = ?`)
      .run(attempts, nextAttemptAt, detail, Date.now(), key);
  }

  /** Records the person's first swipe of `day`. Returns true if this call created it (i.e. it is the first). */
  claimFirstSwipe(personId: string, day: string, at: number): boolean {
    const r = this.db.prepare(`INSERT OR IGNORE INTO person_day (person_id, day, first_seen_at) VALUES (?, ?, ?)`).run(personId, day, at);
    return Number(r.changes) === 1;
  }

  dailyCount(personId: string, day: string): number {
    const r = this.db.prepare(`SELECT sms_count FROM person_day WHERE person_id = ? AND day = ?`).get(personId, day) as
      | { sms_count: number }
      | undefined;
    return r ? Number(r.sms_count) : 0;
  }

  recordSent(personId: string, day: string, direction: Direction, at: number): void {
    this.db
      .prepare(`INSERT INTO person_day (person_id, day, first_seen_at, sms_count) VALUES (?, ?, ?, 1)
                ON CONFLICT (person_id, day) DO UPDATE SET sms_count = sms_count + 1`)
      .run(personId, day, at);
    this.db
      .prepare(`INSERT INTO cooldown (person_id, direction, last_sent_at) VALUES (?, ?, ?)
                ON CONFLICT (person_id, direction) DO UPDATE SET last_sent_at = excluded.last_sent_at`)
      .run(personId, direction, at);
  }

  lastSent(personId: string, direction: Direction): number {
    const r = this.db.prepare(`SELECT last_sent_at FROM cooldown WHERE person_id = ? AND direction = ?`).get(personId, direction) as
      | { last_sent_at: number }
      | undefined;
    return r ? Number(r.last_sent_at) : 0;
  }

  cachedPhone(personId: string, maxAgeMs: number, now = Date.now()): string | null | undefined {
    const r = this.db.prepare(`SELECT phone, fetched_at FROM phone_cache WHERE person_id = ?`).get(personId) as
      | { phone: string | null; fetched_at: number }
      | undefined;
    if (!r || now - Number(r.fetched_at) > maxAgeMs) return undefined; // unknown / expired
    return r.phone; // may be null = "looked up, has no phone"
  }

  cachePhone(personId: string, phone: string | null, now = Date.now()): void {
    this.db
      .prepare(`INSERT INTO phone_cache (person_id, phone, fetched_at) VALUES (?, ?, ?)
                ON CONFLICT (person_id) DO UPDATE SET phone = excluded.phone, fetched_at = excluded.fetched_at`)
      .run(personId, phone, now);
  }

  statusCounts(): Record<string, number> {
    const rows = this.db.prepare(`SELECT status, COUNT(*) AS n FROM inbox GROUP BY status`).all() as { status: string; n: number }[];
    return Object.fromEntries(rows.map(r => [r.status, Number(r.n)]));
  }

  recent(limit = 20): Record<string, unknown>[] {
    return this.db
      .prepare(`SELECT key, person_id, direction, status, attempts, detail, sms_id, occurred_at, updated_at FROM inbox ORDER BY occurred_at DESC LIMIT ?`)
      .all(limit) as Record<string, unknown>[];
  }

  close(): void {
    this.db.close();
  }
}
