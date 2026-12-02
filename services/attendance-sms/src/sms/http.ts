// Generic HTTP adapter for any SMS gateway, or for your own relay in front of one.
// Sends:   POST {url}  JSON { "to": "254712345678", "toE164": "+254712345678", "message": "...", "from": "...", "reference": "..." }
// Expects: any 2xx = accepted. The message ID is read from "messageId", "id" or "message_id" if present.
import { httpRequest, SmsError, type SmsProvider, type SmsResult } from './provider.ts';

export interface HttpSmsOptions {
  url: string;
  /** Sent as the Authorization header, e.g. "Bearer abc123". Optional. */
  authorization?: string;
  from?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class HttpSmsProvider implements SmsProvider {
  readonly name = 'http';
  private opts: HttpSmsOptions;
  private fetchImpl: typeof fetch;

  constructor(opts: HttpSmsOptions) {
    this.opts = opts;
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  async send(to: string, text: string, clientRef?: string): Promise<SmsResult> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (this.opts.authorization) headers.Authorization = this.opts.authorization;
    const r = await httpRequest(this.fetchImpl, this.opts.url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ to, toE164: `+${to}`, message: text, from: this.opts.from || undefined, reference: clientRef }),
    }, this.opts.timeoutMs);
    if (r.status < 200 || r.status >= 300) throw new SmsError(`HTTP${r.status}`, r.text.slice(0, 200), false);
    const b = (r.json ?? {}) as Record<string, unknown>;
    const id = b.messageId ?? b.id ?? b.message_id;
    return { messageId: id === undefined || id === null ? '' : String(id) };
  }
}
