// Polls the HCT message queue (rawmsg) for authentication events. See docs/guides/receiving-events.md#polling-loop
// Run exactly ONE poller per HCT account.
import { log } from '../log.ts';
import type { Store } from '../store.ts';
import type { HctApi } from './client.ts';
import { extractAttendanceEvents, GRANTED_MSG_TYPES } from './events.ts';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function subscribe(hct: HctApi, msgTypes: string[] = GRANTED_MSG_TYPES): Promise<void> {
  await hct.call('/api/hccgw/rawmsg/v1/mq/subscribe', { subscribeType: 1, msgType: msgTypes });
  log.info('subscribed to authentication messages', { msgTypes: msgTypes.length });
}

export async function runPoller(opts: { hct: HctApi; store: Store; signal: AbortSignal; onEvents?: () => void }): Promise<void> {
  const { hct, store, signal } = opts;
  await subscribe(hct); // idempotent; also revives a subscription that lapsed after 2 days without polling
  let backoff = 1000;
  while (!signal.aborted) {
    try {
      const data = await hct.call<{ batchId?: string; remainingNumber?: number; event?: unknown[] }>('/api/hccgw/rawmsg/v1/mq/messages', {});
      const events = extractAttendanceEvents({ event: data?.event ?? [] });
      const added = events.length ? store.enqueue(events) : 0; // persist BEFORE acknowledging
      if (data?.batchId) await hct.call('/api/hccgw/rawmsg/v1/mq/messages/complete', { batchId: data.batchId });
      if (events.length) log.info('poll batch stored', { batchId: data?.batchId, events: events.length, new: added, remaining: data?.remainingNumber });
      if (added) opts.onEvents?.();
      backoff = 1000;
      if (!data?.remainingNumber) await sleep(500); // vendor-recommended interval, timed after `complete`
    } catch (err) {
      log.warn('poll failed; will retry', { error: (err as Error).message, inMs: backoff });
      await sleep(backoff);
      backoff = Math.min(backoff * 2, 60_000);
      if (/OPEN000016/.test((err as Error).message)) await subscribe(hct).catch(() => undefined);
    }
  }
}
