import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AttendanceEvent } from '../src/hct/events.ts';
import { Processor } from '../src/processor.ts';
import { DryRunSmsProvider, SmsError, type SmsProvider } from '../src/sms/provider.ts';
import { Store } from '../src/store.ts';
import { event, FakeHct, T0, testConfig } from './helpers.ts';

function setup(env: Record<string, string> = {}, sms: SmsProvider = new DryRunSmsProvider()) {
  const store = new Store(':memory:');
  const hct = new FakeHct();
  let now = T0 + 5_000;
  const p = new Processor({ cfg: testConfig(env), store, hct, sms, now: () => now });
  const run = async (...events: AttendanceEvent[]) => {
    store.enqueue(events, now);
    await p.drain();
    return store.recent(50);
  };
  return { store, hct, sms: sms as DryRunSmsProvider, p, run, advance: (ms: number) => (now += ms), at: () => now };
}

test('check-in sends one SMS with the rendered template in site time', async () => {
  const { run, sms } = setup();
  const [row] = await run(event());
  assert.equal(row!.status, 'SENT');
  assert.equal(sms.sent.length, 1);
  assert.equal(sms.sent[0]!.to, '254700000001');
  assert.equal(sms.sent[0]!.text, 'Hi Jane, you checked IN at Head Office at 08:02 on 01 Dec.');
});

test('check-out uses the OUT template', async () => {
  const { run, sms } = setup({ TEMPLATE_OUT: 'Bye {fullName} {time}' });
  await run(event({ attendanceStatus: 2, key: 'k-out' }));
  assert.equal(sms.sent[0]!.text, 'Bye Jane Doe 08:02');
});

test('duplicate deliveries of the same event send once', async () => {
  const { run, sms } = setup();
  await run(event());
  await run(event());
  assert.equal(sms.sent.length, 1);
});

test('repeat swipes within the cool-down are skipped', async () => {
  const { run, sms, advance } = setup({ COOLDOWN_SECONDS: '120' });
  await run(event({ key: 'a' }));
  advance(10_000);
  const rows = await run(event({ key: 'b', occurredAt: T0 + 10_000 }));
  assert.equal(sms.sent.length, 1);
  assert.equal(rows.find(r => r.key === 'b')!.detail, 'cooldown');
});

test('failed authentication, non-granted types and break statuses do not send', async () => {
  const { run, sms } = setup();
  const rows = await run(
    event({ key: 'a', authResult: 0 }),
    event({ key: 'b', eventType: 110007 }),
    event({ key: 'c', attendanceStatus: 3 }),
  );
  assert.equal(sms.sent.length, 0);
  assert.deepEqual(rows.map(r => r.detail).sort(), ['attendance_status_3', 'auth_not_successful', 'event_type_110007_not_granted']);
});

test('stale offline events are logged but not texted', async () => {
  const { run, sms, advance } = setup({ STALE_EVENT_MINUTES: '15' });
  advance(20 * 60_000);
  const [row] = await run(event({ live: false }));
  assert.equal(sms.sent.length, 0);
  assert.equal(row!.detail, 'stale_offline_event');
});

test('missing phone is looked up via persons/get and cached', async () => {
  const { run, sms, hct } = setup();
  hct.phones['P1'] = '+254700000009';
  await run(event({ key: 'a', phone: '' }));
  await run(event({ key: 'b', phone: '', attendanceStatus: 2 }));
  assert.equal(sms.sent.length, 2);
  assert.equal(sms.sent[0]!.to, '254700000009');
  assert.equal(hct.calls.filter(c => c.path.endsWith('/persons/get')).length, 1);
});

test('no phone anywhere -> SKIPPED no_phone', async () => {
  const { run, sms } = setup();
  const [row] = await run(event({ phone: '' }));
  assert.equal(sms.sent.length, 0);
  assert.equal(row!.detail, 'no_phone');
});

test('status 0 uses the device map, then first-swipe-in fallback', async () => {
  const { run, sms } = setup({ DEVICE_DIRECTIONS: 'EXIT1:OUT' });
  await run(event({ key: 'a', attendanceStatus: 0, deviceSerial: 'EXIT1' }));
  assert.match(sms.sent[0]!.text, /checked OUT/);

  const s2 = setup();
  await s2.run(event({ key: 'a', attendanceStatus: 0 }));
  s2.advance(3 * 3600_000);
  const rows = await s2.run(event({ key: 'b', attendanceStatus: 0, occurredAt: T0 + 3 * 3600_000 }));
  assert.equal(s2.sms.sent.length, 1);
  assert.match(s2.sms.sent[0]!.text, /checked IN/);
  assert.equal(rows.find(r => r.key === 'b')!.detail, 'not_first_swipe_of_day');
});

test('a status-0 swipe after a real check-in is not treated as first of day', async () => {
  const { run, sms, advance } = setup();
  await run(event({ key: 'a', attendanceStatus: 1 }));
  advance(3 * 3600_000);
  await run(event({ key: 'b', attendanceStatus: 0, occurredAt: T0 + 3 * 3600_000 }));
  assert.equal(sms.sent.length, 1);
});

test('daily cap', async () => {
  const { run, sms, advance } = setup({ MAX_SMS_PER_PERSON_PER_DAY: '2', COOLDOWN_SECONDS: '0' });
  for (let i = 0; i < 4; i++) {
    await run(event({ key: `k${i}`, attendanceStatus: i % 2 ? 2 : 1, occurredAt: T0 + i * 1000 }));
    advance(1000);
  }
  assert.equal(sms.sent.length, 2);
});

test('retryable SMS errors are retried, permanent ones fail', async () => {
  let calls = 0;
  const flaky: SmsProvider = {
    name: 'flaky',
    async send() {
      calls++;
      if (calls === 1) throw new SmsError('4090', 'internal error', true);
      return { messageId: 'm2' };
    },
  };
  const s = setup({}, flaky);
  let [row] = await s.run(event());
  assert.equal(row!.status, 'PENDING');
  s.advance(31_000);
  await s.p.drain();
  [row] = s.store.recent();
  assert.equal(row!.status, 'SENT');
  assert.equal(row!.sms_id, 'm2');

  const bad: SmsProvider = { name: 'bad', async send() { throw new SmsError('1003', 'Invalid mobile number', false); } };
  const s2 = setup({}, bad);
  const [r2] = await s2.run(event());
  assert.equal(r2!.status, 'FAILED');
});

test('gives up when the event is older than MAX_SMS_DELAY_MINUTES', async () => {
  const { run, sms, advance } = setup({ MAX_SMS_DELAY_MINUTES: '60' });
  advance(2 * 3600_000);
  const [row] = await run(event());
  assert.equal(sms.sent.length, 0);
  assert.equal(row!.detail, 'too_old');
});
