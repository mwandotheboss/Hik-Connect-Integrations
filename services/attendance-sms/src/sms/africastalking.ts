// Africa's Talking SMS API client.
// Docs: https://developers.africastalking.com/docs/sms/sending  (POST {base}/version1/messaging, form-encoded)
import { httpRequest, SmsError, type SmsProvider, type SmsResult } from './provider.ts';

/** Per-recipient status codes. 100-102 mean accepted. */
export const AT_CODES: Record<string, string> = {
  '100': 'Processed',
  '101': 'Sent',
  '102': 'Queued',
  '401': 'RiskHold',
  '402': 'InvalidSenderId',
  '403': 'InvalidPhoneNumber',
  '404': 'UnsupportedNumberType',
  '405': 'InsufficientBalance',
  '406': 'UserInBlacklist',
  '407': 'CouldNotRoute',
  '500': 'InternalServerError',
  '501': 'GatewayError',
  '502': 'RejectedByGateway',
};
const ACCEPTED = new Set(['100', '101', '102']);
/** 405 (insufficient balance) is retryable so messages go out after a top-up. */
const RETRYABLE = new Set(['405', '500', '501']);

export interface AfricasTalkingOptions {
  username: string;
  apiKey: string;
  /** Optional alphanumeric sender ID or short code. Empty = the account default. */
  senderId?: string;
  /** https://api.africastalking.com (live) or https://api.sandbox.africastalking.com (sandbox). */
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class AfricasTalkingSmsProvider implements SmsProvider {
  readonly name = 'africastalking';
  private opts: AfricasTalkingOptions;
  private base: string;
  private fetchImpl: typeof fetch;

  constructor(opts: AfricasTalkingOptions) {
    this.opts = opts;
    this.base = (opts.baseUrl || 'https://api.africastalking.com').replace(/\/+$/, '');
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return { apiKey: this.opts.apiKey, Accept: 'application/json', ...extra };
  }

  async send(to: string, text: string): Promise<SmsResult> {
    const form = new URLSearchParams({ username: this.opts.username, to: `+${to}`, message: text });
    if (this.opts.senderId) form.set('from', this.opts.senderId);
    const r = await httpRequest(this.fetchImpl, `${this.base}/version1/messaging`, {
      method: 'POST',
      headers: this.headers({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      body: form.toString(),
    }, this.opts.timeoutMs);
    if (r.status === 401) throw new SmsError('HTTP401', 'invalid username or API key', false);
    if (r.status >= 400) throw new SmsError(`HTTP${r.status}`, r.text.slice(0, 200), false);

    const data = (r.json as { SMSMessageData?: { Message?: string; Recipients?: Record<string, unknown>[] } } | null)?.SMSMessageData;
    const rec = data?.Recipients?.[0];
    if (!rec) throw new SmsError('NO_RECIPIENTS', data?.Message || r.text.slice(0, 200) || 'empty response', false);
    const code = String(rec.statusCode ?? '');
    if (ACCEPTED.has(code)) return { messageId: String(rec.messageId ?? '') };
    throw new SmsError(code || 'UNKNOWN', String(rec.status ?? AT_CODES[code] ?? 'send failed'), RETRYABLE.has(code));
  }

  async getBalance(): Promise<unknown> {
    const url = `${this.base}/version1/user?username=${encodeURIComponent(this.opts.username)}`;
    return (await httpRequest(this.fetchImpl, url, { method: 'GET', headers: this.headers() }, this.opts.timeoutMs)).json;
  }
}
