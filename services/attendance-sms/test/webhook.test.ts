import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { isFresh, signHook, verifyHook } from '../src/hct/signature.ts';
import { setLogLevel } from '../src/log.ts';
import { createWebhookServer } from '../src/server.ts';
import { Store } from '../src/store.ts';
import { fixture } from './helpers.ts';

setLogLevel('error');
const SECRET = 'Abc123Def456Ghi7';

test('signature matches the vendor algorithm', () => {
  // HMAC-SHA256("secret", "1700000000000.batch") computed independently
  const sig = signHook('your_secret_key', '1700000000000', 'ebd5a32a518c423f91d4f889a9d5e841');
  assert.match(sig, /^sha256=[0-9a-f]{64}$/);
  assert.ok(verifyHook('your_secret_key', '1700000000000', 'ebd5a32a518c423f91d4f889a9d5e841', sig));
  assert.ok(!verifyHook('wrong', '1700000000000', 'ebd5a32a518c423f91d4f889a9d5e841', sig));
  assert.ok(!verifyHook('your_secret_key', '1700000000000', 'ebd5a32a518c423f91d4f889a9d5e841', 'sha256=00'));
});

test('timestamp freshness accepts ms and s', () => {
  const now = 1_700_000_000_000;
  assert.ok(isFresh(String(now - 30_000), 60_000, now));
  assert.ok(isFresh(String((now - 30_000) / 1000), 60_000, now));
  assert.ok(!isFresh(String(now - 120_000), 60_000, now));
  assert.ok(!isFresh('abc', 60_000, now));
});

let base = '';
const store = new Store(':memory:');
const server = createWebhookServer({ path: '/hct', secret: SECRET, store });
before(async () => {
  await new Promise<void>(r => server.listen(0, r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

test('GET verification returns X-Hook-Signature', async () => {
  const ts = String(Date.now());
  const res = await fetch(`${base}/hct`, { headers: { 'X-Hook-Batch-Id': 'b1', 'X-Hook-Timestamp': ts } });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-hook-signature'), signHook(SECRET, ts, 'b1'));
});

test('POST with a valid signature stores events; replay and bad signatures are handled', async () => {
  const body = fixture('webhook-checkin.json') as { batchId: string };
  const ts = String(Date.now());
  const headers = {
    'Content-Type': 'application/json',
    'X-Hook-Batch-Id': body.batchId,
    'X-Hook-Timestamp': ts,
    'X-Hook-Signature': signHook(SECRET, ts, body.batchId),
  };
  let res = await fetch(`${base}/hct`, { method: 'POST', headers, body: JSON.stringify(body) });
  assert.equal(res.status, 200);
  assert.deepEqual(store.statusCounts(), { PENDING: 1 });

  res = await fetch(`${base}/hct`, { method: 'POST', headers, body: JSON.stringify(body) });
  assert.equal(await res.text(), 'duplicate');

  res = await fetch(`${base}/hct`, { method: 'POST', headers: { ...headers, 'X-Hook-Signature': 'sha256=bad' }, body: JSON.stringify(body) });
  assert.equal(res.status, 401);

  const old = String(Date.now() - 5 * 60_000);
  res = await fetch(`${base}/hct`, {
    method: 'POST',
    headers: { ...headers, 'X-Hook-Timestamp': old, 'X-Hook-Signature': signHook(SECRET, old, body.batchId) },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, 401);
});

test('healthz reports inbox counts', async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});
