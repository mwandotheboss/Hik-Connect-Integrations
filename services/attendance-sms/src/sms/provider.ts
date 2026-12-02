export interface SmsResult {
  messageId: string;
}

/** Thrown by providers. `retryable` tells the worker whether trying again later can help. */
export class SmsError extends Error {
  code: string;
  retryable: boolean;
  constructor(code: string, message: string, retryable: boolean) {
    super(`${code}: ${message}`);
    this.code = code;
    this.retryable = retryable;
  }
}

export interface SmsProvider {
  readonly name: string;
  /** `to` is already normalised to international digits without "+", e.g. 254712345678. */
  send(to: string, text: string, clientRef?: string): Promise<SmsResult>;
  /** Optional: account balance, returned as the gateway sends it. */
  getBalance?(): Promise<unknown>;
  /** Optional: delivery status of a message ID returned by send(). */
  getDeliveryReport?(messageId: string): Promise<unknown>;
}

/** Shared HTTP call for providers: network errors and HTTP 429/5xx become retryable SmsErrors. */
export async function httpRequest(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs = 20_000,
): Promise<{ status: number; text: string; json: unknown }> {
  let res: Response;
  try {
    res = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    throw new SmsError('NETWORK', (err as Error).message, true);
  }
  const text = await res.text();
  if (res.status >= 500 || res.status === 429) throw new SmsError(`HTTP${res.status}`, text.slice(0, 200), true);
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* some gateways answer with plain text */
  }
  return { status: res.status, text, json };
}

export class DryRunSmsProvider implements SmsProvider {
  readonly name = 'dry-run';
  sent: { to: string; text: string; clientRef?: string }[] = [];
  async send(to: string, text: string, clientRef?: string): Promise<SmsResult> {
    this.sent.push({ to, text, clientRef });
    return { messageId: `dry-run-${this.sent.length}` };
  }
}
