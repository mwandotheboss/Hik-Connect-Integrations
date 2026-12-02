import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadConfig } from '../src/config.ts';
import { AfricasTalkingSmsProvider } from '../src/sms/africastalking.ts';
import { HttpSmsProvider } from '../src/sms/http.ts';
import { createGateway, createSmsProvider, SMS_ADAPTERS } from '../src/sms/index.ts';
import { SmsError } from '../src/sms/provider.ts';
import { TwilioSmsProvider } from '../src/sms/twilio.ts';

type Seen = { url?: string; method?: string; headers?: Record<string, string>; body?: string };

function fakeFetch(status: number, body: unknown, seen: Seen = {}) {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    seen.url = String(url);
    seen.method = init?.method;
    seen.headers = init?.headers as Record<string, string>;
    seen.body = init?.body === undefined ? undefined : String(init.body);
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
  }) as typeof fetch;
}
const isSmsError = (code: string, retryable: boolean) => (e: unknown) =>
  e instanceof SmsError && e.code === code && e.retryable === retryable;

// --- Africa's Talking ------------------------------------------------------

test("Africa's Talking: form-encoded request with +E.164 number, returns messageId", async () => {
  const seen: Seen = {};
  const p = new AfricasTalkingSmsProvider({
    username: 'myapp', apiKey: 'KEY', senderId: 'ACME',
    fetchImpl: fakeFetch(201, { SMSMessageData: { Message: 'Sent to 1/1', Recipients: [{ statusCode: 101, number: '+254700000001', status: 'Success', messageId: 'ATPid_1' }] } }, seen),
  });
  assert.deepEqual(await p.send('254700000001', 'Hello'), { messageId: 'ATPid_1' });
  assert.equal(seen.url, 'https://api.africastalking.com/version1/messaging');
  assert.equal(seen.headers?.apiKey, 'KEY');
  const form = new URLSearchParams(seen.body);
  assert.equal(form.get('username'), 'myapp');
  assert.equal(form.get('to'), '+254700000001');
  assert.equal(form.get('message'), 'Hello');
  assert.equal(form.get('from'), 'ACME');
});

test("Africa's Talking: per-recipient errors and auth failures are classified", async () => {
  const mk = (statusCode: number) => new AfricasTalkingSmsProvider({ username: 'u', apiKey: 'k',
    fetchImpl: fakeFetch(201, { SMSMessageData: { Recipients: [{ statusCode, status: 'x' }] } }) });
  await assert.rejects(mk(403).send('254700000001', 'x'), isSmsError('403', false)); // invalid number
  await assert.rejects(mk(405).send('254700000001', 'x'), isSmsError('405', true)); // insufficient balance
  await assert.rejects(mk(500).send('254700000001', 'x'), isSmsError('500', true));
  const auth = new AfricasTalkingSmsProvider({ username: 'u', apiKey: 'bad', fetchImpl: fakeFetch(401, 'The supplied authentication is invalid') });
  await assert.rejects(auth.send('254700000001', 'x'), isSmsError('HTTP401', false));
  const none = new AfricasTalkingSmsProvider({ username: 'u', apiKey: 'k', fetchImpl: fakeFetch(201, { SMSMessageData: { Message: 'InvalidSenderId', Recipients: [] } }) });
  await assert.rejects(none.send('254700000001', 'x'), isSmsError('NO_RECIPIENTS', false));
});

// --- Twilio ----------------------------------------------------------------

test('Twilio: basic auth, From vs MessagingServiceSid, returns sid', async () => {
  const seen: Seen = {};
  const p = new TwilioSmsProvider({ accountSid: 'AC123', authToken: 'tok', from: '+15005550006', fetchImpl: fakeFetch(201, { sid: 'SM1', status: 'queued' }, seen) });
  assert.deepEqual(await p.send('254700000001', 'Hello'), { messageId: 'SM1' });
  assert.equal(seen.url, 'https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json');
  assert.equal(seen.headers?.Authorization, `Basic ${Buffer.from('AC123:tok').toString('base64')}`);
  const form = new URLSearchParams(seen.body);
  assert.equal(form.get('To'), '+254700000001');
  assert.equal(form.get('From'), '+15005550006');

  const seen2: Seen = {};
  await new TwilioSmsProvider({ accountSid: 'AC123', authToken: 'tok', from: 'MG999', fetchImpl: fakeFetch(201, { sid: 'SM2' }, seen2) }).send('254700000001', 'x');
  assert.equal(new URLSearchParams(seen2.body).get('MessagingServiceSid'), 'MG999');
});

test('Twilio: API errors are permanent, rate limits and 5xx are retryable', async () => {
  const bad = new TwilioSmsProvider({ accountSid: 'AC1', authToken: 't', from: '+1', fetchImpl: fakeFetch(400, { code: 21211, message: "Invalid 'To' Phone Number" }) });
  await assert.rejects(bad.send('254700000001', 'x'), isSmsError('21211', false));
  const busy = new TwilioSmsProvider({ accountSid: 'AC1', authToken: 't', from: '+1', fetchImpl: fakeFetch(429, { code: 20429 }) });
  await assert.rejects(busy.send('254700000001', 'x'), isSmsError('HTTP429', true));
  const down = new TwilioSmsProvider({ accountSid: 'AC1', authToken: 't', from: '+1', fetchImpl: fakeFetch(503, 'unavailable') });
  await assert.rejects(down.send('254700000001', 'x'), isSmsError('HTTP503', true));
});

// --- Generic HTTP ------------------------------------------------------------

test('HTTP adapter: posts JSON with both number formats and reads the id', async () => {
  const seen: Seen = {};
  const p = new HttpSmsProvider({ url: 'https://relay.example.com/sms', authorization: 'Bearer abc', from: 'ACME', fetchImpl: fakeFetch(200, { id: 77 }, seen) });
  assert.deepEqual(await p.send('254700000001', 'Hello', 'ref-1'), { messageId: '77' });
  assert.equal(seen.headers?.Authorization, 'Bearer abc');
  assert.deepEqual(JSON.parse(seen.body!), { to: '254700000001', toE164: '+254700000001', message: 'Hello', from: 'ACME', reference: 'ref-1' });

  const rejected = new HttpSmsProvider({ url: 'https://relay.example.com/sms', fetchImpl: fakeFetch(400, 'bad number') });
  await assert.rejects(rejected.send('254700000001', 'x'), isSmsError('HTTP400', false));
  const ok204 = new HttpSmsProvider({ url: 'https://relay.example.com/sms', fetchImpl: fakeFetch(202, '') });
  assert.deepEqual(await ok204.send('254700000001', 'x'), { messageId: '' });
});

// --- Choosing the adapter ---------------------------------------------------

test('SMS_PROVIDER picks the adapter and reports missing settings', () => {
  assert.deepEqual(Object.keys(SMS_ADAPTERS).sort(), ['africastalking', 'celcom', 'http', 'twilio']);
  const cfg = (env: Record<string, string>) => loadConfig({ SMS_DRY_RUN: 'false', ...env });

  assert.equal(createGateway(cfg({ SMS_PROVIDER: 'africastalking', AT_USERNAME: 'u', AT_API_KEY: 'k' })).name, 'africastalking');
  assert.equal(createGateway(cfg({ SMS_PROVIDER: 'Celcom', CELCOM_API_KEY: 'k', CELCOM_PARTNER_ID: 'p', CELCOM_SHORTCODE: 's' })).name, 'celcom');
  assert.equal(createGateway(cfg({ SMS_PROVIDER: 'http', SMS_HTTP_URL: 'https://x' })).name, 'http');
  assert.equal(createGateway(cfg({ SMS_PROVIDER: 'twilio', TWILIO_ACCOUNT_SID: 'a', TWILIO_AUTH_TOKEN: 't', TWILIO_FROM: '+1' })).name, 'twilio');

  assert.throws(() => createGateway(cfg({})), /Set SMS_PROVIDER/);
  assert.throws(() => createGateway(cfg({ SMS_PROVIDER: 'carrier-pigeon' })), /Unknown SMS_PROVIDER/);
  assert.throws(() => createGateway(cfg({ SMS_PROVIDER: 'twilio', TWILIO_ACCOUNT_SID: 'a' })), /TWILIO_AUTH_TOKEN, TWILIO_FROM/);
});

test('dry-run needs no gateway settings', () => {
  assert.equal(createSmsProvider(loadConfig({})).name, 'dry-run');
  assert.throws(() => createSmsProvider(loadConfig({ SMS_DRY_RUN: 'false' })), /Set SMS_PROVIDER/);
});
