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
}

export class DryRunSmsProvider implements SmsProvider {
  readonly name = 'dry-run';
  sent: { to: string; text: string; clientRef?: string }[] = [];
  async send(to: string, text: string, clientRef?: string): Promise<SmsResult> {
    this.sent.push({ to, text, clientRef });
    return { messageId: `dry-run-${this.sent.length}` };
  }
}
