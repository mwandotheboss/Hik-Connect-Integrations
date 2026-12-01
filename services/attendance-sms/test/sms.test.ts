import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CelcomSmsProvider, parseSendResponse } from '../src/sms/celcom.ts';
import { SmsError } from '../src/sms/provider.ts';
import { gsm7Segments, normalizePhone, renderTemplate, toGsm7 } from '../src/sms/text.ts';

test('normalizes Kenyan numbers to 2547... format', () => {
  assert.equal(normalizePhone('0712345678', '254'), '254712345678');
  assert.equal(normalizePhone('+254 712 345 678', '254'), '254712345678');
  assert.equal(normalizePhone('254712345678', '254'), '254712345678');
  assert.equal(normalizePhone('712345678', '254'), '254712345678');
  assert.equal(normalizePhone('0110000000', '254'), '254110000000');
  assert.equal(normalizePhone('00254712345678', '254'), '254712345678');
  assert.equal(normalizePhone('+44 7911 123456', '254'), '447911123456');
  assert.equal(normalizePhone('', '254'), null);
  assert.equal(normalizePhone('12', '254'), null);
});

test('toGsm7 strips accents and smart punctuation', () => {
  assert.equal(toGsm7('Zoë’s “badge” – ok…'), 'Zoe\'s "badge" - ok...');
  assert.equal(toGsm7('José'), 'José'); // é is in the GSM basic set
  assert.equal(toGsm7('Łukasz 😀'), 'Lukasz ?');
});

test('segment counting', () => {
  assert.equal(gsm7Segments('a'.repeat(160)), 1);
  assert.equal(gsm7Segments('a'.repeat(161)), 2);
  assert.equal(gsm7Segments('€'.repeat(80)), 1);
  assert.equal(gsm7Segments('€'.repeat(81)), 2);
});

test('renderTemplate', () => {
  assert.equal(renderTemplate('Hi {firstName}, IN at {site} {missing}.', { firstName: 'Jane', site: 'HQ' }), 'Hi Jane, IN at HQ .');
});

test('parses Celcom responses with either spelling of the code field', () => {
  assert.deepEqual(parseSendResponse({ responses: [{ 'respose-code': 200, 'response-description': 'Success', mobile: 254700000001, messageid: 8290842, networkid: '1' }] }), {
    code: '200', description: 'Success', messageId: '8290842',
  });
  assert.equal(parseSendResponse({ responses: [{ 'response-code': 1003, 'response-description': 'Invalid mobile number' }] }).code, '1003');
  assert.equal(parseSendResponse({ 'response-code': 1006, 'response-description': 'Invalid credentials' }).code, '1006');
  assert.equal(parseSendResponse(null).code, 'NO_RESPONSE');
});

function fakeFetch(status: number, body: unknown, seen: { url?: string; body?: any }) {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    seen.url = String(url);
    seen.body = JSON.parse(String(init?.body));
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
  }) as typeof fetch;
}

test('CelcomSmsProvider sends the documented JSON body and returns the message id', async () => {
  const seen: { url?: string; body?: any } = {};
  const p = new CelcomSmsProvider({
    apiKey: 'KEY', partnerId: '123', shortcode: 'SENDER',
    fetchImpl: fakeFetch(200, { responses: [{ 'respose-code': 200, 'response-description': 'Success', messageid: 42 }] }, seen),
  });
  const r = await p.send('254700000001', 'Hello');
  assert.equal(r.messageId, '42');
  assert.equal(seen.url, 'https://isms.celcomafrica.com/api/services/sendsms/');
  assert.deepEqual(seen.body, { apikey: 'KEY', partnerID: '123', shortcode: 'SENDER', mobile: '254700000001', message: 'Hello', pass_type: 'plain' });
});

test('Celcom errors are classified as retryable or not', async () => {
  const mk = (code: number) =>
    new CelcomSmsProvider({ apiKey: 'k', partnerId: 'p', shortcode: 's', fetchImpl: fakeFetch(200, { responses: [{ 'response-code': code }] }, {}) });
  await assert.rejects(mk(1003).send('254700000001', 'x'), (e: unknown) => e instanceof SmsError && e.code === '1003' && !e.retryable);
  await assert.rejects(mk(1006).send('254700000001', 'x'), (e: unknown) => e instanceof SmsError && !e.retryable);
  await assert.rejects(mk(4090).send('254700000001', 'x'), (e: unknown) => e instanceof SmsError && e.retryable);
  await assert.rejects(mk(1004).send('254700000001', 'x'), (e: unknown) => e instanceof SmsError && e.retryable);
  const http500 = new CelcomSmsProvider({ apiKey: 'k', partnerId: 'p', shortcode: 's', fetchImpl: fakeFetch(502, 'Bad Gateway', {}) });
  await assert.rejects(http500.send('254700000001', 'x'), (e: unknown) => e instanceof SmsError && e.retryable);
});
