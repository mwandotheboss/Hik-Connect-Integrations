// Twilio Programmable Messaging client.
// Docs: https://www.twilio.com/docs/messaging/api/message-resource  (POST /2010-04-01/Accounts/{Sid}/Messages.json)
import { httpRequest, SmsError, type SmsProvider, type SmsResult } from './provider.ts';

export interface TwilioOptions {
  accountSid: string;
  authToken: string;
  /** A Twilio number (+...), an alphanumeric sender ID, or a Messaging Service SID (MG...). */
  from: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class TwilioSmsProvider implements SmsProvider {
  readonly name = 'twilio';
  private opts: TwilioOptions;
  private base: string;
  private fetchImpl: typeof fetch;

  constructor(opts: TwilioOptions) {
    this.opts = opts;
    this.base = `${(opts.baseUrl || 'https://api.twilio.com').replace(/\/+$/, '')}/2010-04-01/Accounts/${encodeURIComponent(opts.accountSid)}`;
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  private auth(): string {
    return `Basic ${Buffer.from(`${this.opts.accountSid}:${this.opts.authToken}`).toString('base64')}`;
  }

  async send(to: string, text: string): Promise<SmsResult> {
    const form = new URLSearchParams({ To: `+${to}`, Body: text });
    form.set(this.opts.from.startsWith('MG') ? 'MessagingServiceSid' : 'From', this.opts.from);
    const r = await httpRequest(this.fetchImpl, `${this.base}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: this.auth(), 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: form.toString(),
    }, this.opts.timeoutMs);
    const body = (r.json ?? {}) as { sid?: string; code?: number; message?: string };
    if (r.status >= 200 && r.status < 300 && body.sid) return { messageId: body.sid };
    const code = body.code ? String(body.code) : `HTTP${r.status}`;
    // 20429 = too many requests; everything else (bad number, unverified sender, auth) needs a fix, not a retry.
    throw new SmsError(code, body.message || r.text.slice(0, 200) || 'send failed', code === '20429');
  }

  async getBalance(): Promise<unknown> {
    return (await httpRequest(this.fetchImpl, `${this.base}/Balance.json`, { method: 'GET', headers: { Authorization: this.auth() } }, this.opts.timeoutMs)).json;
  }

  async getDeliveryReport(messageId: string): Promise<unknown> {
    const url = `${this.base}/Messages/${encodeURIComponent(messageId)}.json`;
    return (await httpRequest(this.fetchImpl, url, { method: 'GET', headers: { Authorization: this.auth() } }, this.opts.timeoutMs)).json;
  }
}
