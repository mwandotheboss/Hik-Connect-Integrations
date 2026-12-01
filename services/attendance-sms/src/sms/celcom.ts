// Celcom Africa SMS API client.
// Docs: https://celcomafrica.com/developers  (send: POST {base}/sendsms/, DLR: /getdlr/, balance: /getbalance/)
import { SmsError, type SmsProvider, type SmsResult } from './provider.ts';

/** Celcom response codes (from the developer page). */
export const CELCOM_CODES: Record<string, string> = {
  '200': 'Successful request',
  '1001': 'Invalid sender ID',
  '1002': 'Network not allowed',
  '1003': 'Invalid mobile number',
  '1004': 'Low bulk credits',
  '1005': 'Failed - system error',
  '1006': 'Invalid credentials',
  '1007': 'Failed - system error',
  '1008': 'No delivery report',
  '1009': 'Unsupported data type',
  '1010': 'Unsupported request type',
  '4090': 'Internal error - retry after 5 minutes',
  '4091': 'No Partner ID set',
  '4092': 'No API key provided',
  '4093': 'Details not found',
};
/** Codes where a later retry can succeed. 1004 (low credits) is retryable so messages go out after a top-up. */
const RETRYABLE = new Set(['1004', '1005', '1007', '4090']);

export interface CelcomOptions {
  apiKey: string;
  partnerId: string;
  shortcode: string;
  baseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

type CelcomItem = Record<string, unknown>;

/** Reads the per-message result. The vendor sample spells the field "respose-code"; accept both spellings. */
export function parseSendResponse(body: unknown): { code: string; description: string; messageId: string } {
  const b = body as Record<string, unknown> | null;
  const item: CelcomItem | undefined = Array.isArray(b?.responses) ? (b!.responses as CelcomItem[])[0] : (b as CelcomItem | undefined);
  if (!item || typeof item !== 'object') return { code: 'NO_RESPONSE', description: 'empty response', messageId: '' };
  const code = String(item['response-code'] ?? item['respose-code'] ?? item['responseCode'] ?? item['code'] ?? 'UNKNOWN');
  const description = String(item['response-description'] ?? item['description'] ?? CELCOM_CODES[code] ?? '');
  const messageId = item['messageid'] ?? item['messageId'] ?? item['messageID'];
  return { code, description, messageId: messageId === undefined || messageId === null ? '' : String(messageId) };
}

export class CelcomSmsProvider implements SmsProvider {
  readonly name = 'celcom';
  private opts: CelcomOptions;
  private base: string;
  private fetchImpl: typeof fetch;

  constructor(opts: CelcomOptions) {
    this.opts = opts;
    this.base = (opts.baseUrl ?? 'https://isms.celcomafrica.com/api/services').replace(/\/+$/, '');
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  private async post(path: string, body: Record<string, unknown>): Promise<unknown> {
    let res: Response;
    try {
      res = await this.fetchImpl(`${this.base}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ apikey: this.opts.apiKey, partnerID: this.opts.partnerId, ...body }),
        signal: AbortSignal.timeout(this.opts.timeoutMs ?? 20_000),
      });
    } catch (err) {
      throw new SmsError('NETWORK', (err as Error).message, true);
    }
    const text = await res.text();
    if (res.status >= 500) throw new SmsError(`HTTP${res.status}`, text.slice(0, 200), true);
    try {
      return JSON.parse(text);
    } catch {
      throw new SmsError(`HTTP${res.status}`, `non-JSON response: ${text.slice(0, 200)}`, res.status >= 500 || res.status === 429);
    }
  }

  // clientRef is not sent: Celcom documents `clientsmsid` only for the bulk endpoint.
  async send(to: string, text: string, _clientRef?: string): Promise<SmsResult> {
    const body = await this.post('/sendsms/', {
      shortcode: this.opts.shortcode,
      mobile: to,
      message: text,
      pass_type: 'plain',
    });
    const r = parseSendResponse(body);
    if (r.code === '200') return { messageId: r.messageId };
    throw new SmsError(r.code, r.description || CELCOM_CODES[r.code] || 'send failed', RETRYABLE.has(r.code));
  }

  /** Delivery report for a message ID returned by send(). Response shape is not documented, so it's returned raw. */
  getDeliveryReport(messageId: string): Promise<unknown> {
    return this.post('/getdlr/', { messageID: messageId });
  }

  /** Account credit balance. Response shape is not documented, so it's returned raw. */
  getBalance(): Promise<unknown> {
    return this.post('/getbalance/', {});
  }
}
