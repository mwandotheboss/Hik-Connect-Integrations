// HCT webhook signature: X-Hook-Signature = "sha256=" + hex(HMAC_SHA256(signSecret, timestamp + "." + batchId))
// See docs/guides/webhooks.md#security-signature-verification
import { createHmac, timingSafeEqual } from 'node:crypto';

export function signHook(secret: string, timestamp: string, batchId: string): string {
  return 'sha256=' + createHmac('sha256', secret).update(`${timestamp}.${batchId}`, 'utf8').digest('hex');
}

/** Accepts the timestamp in ms (as in the vendor sample) or seconds. */
export function isFresh(timestamp: string, maxSkewMs: number, now = Date.now()): boolean {
  const n = Number(timestamp);
  if (!Number.isFinite(n) || n <= 0) return false;
  const ms = n > 1e12 ? n : n * 1000;
  return Math.abs(now - ms) <= maxSkewMs;
}

export function verifyHook(secret: string, timestamp: string, batchId: string, signature: string): boolean {
  const expected = Buffer.from(signHook(secret, timestamp, batchId));
  const given = Buffer.from(signature || '');
  return expected.length === given.length && timingSafeEqual(expected, given);
}
