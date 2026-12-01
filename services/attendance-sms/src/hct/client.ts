// Minimal Hik-Connect for Teams OpenAPI client: token caching + refresh, 5 req/s throttle, errorCode checks.
// See docs/guides/authentication.md.

export class HctError extends Error {
  code: string;
  path: string;
  constructor(code: string, message: string, path: string) {
    super(`${code}: ${message} (${path})`);
    this.code = code;
    this.path = path;
  }
}

type Envelope<T> = { errorCode?: string; message?: string; errorMsg?: string; Message?: string; data?: T; Data?: T };

export interface HctApi {
  call<T = unknown>(path: string, body?: unknown, method?: 'POST' | 'GET'): Promise<T>;
}

export interface HctClientOptions {
  baseUrl: string;
  appKey: string;
  secretKey: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const TOKEN_ERRORS = new Set(['OPEN000006', 'OPEN000007']);
const REFRESH_BEFORE_MS = 24 * 3600 * 1000;
const MIN_SPACING_MS = 200; // 5 requests per second

export class HctClient implements HctApi {
  private opts: HctClientOptions;
  private fetchImpl: typeof fetch;
  private token = '';
  private areaDomain = '';
  private expiresAt = 0;
  private refreshing: Promise<void> | null = null;
  private nextSlot = 0;

  constructor(opts: HctClientOptions) {
    this.opts = opts;
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  private async throttle(): Promise<void> {
    const now = Date.now();
    const start = Math.max(now, this.nextSlot);
    this.nextSlot = start + MIN_SPACING_MS;
    if (start > now) await new Promise(r => setTimeout(r, start - now));
  }

  private async request(url: string, init: RequestInit): Promise<Envelope<unknown>> {
    await this.throttle();
    const res = await this.fetchImpl(url, { ...init, signal: AbortSignal.timeout(this.opts.timeoutMs ?? 20_000) });
    const text = await res.text();
    let body: Envelope<unknown>;
    try {
      body = JSON.parse(text);
    } catch {
      throw new HctError(`HTTP${res.status}`, `non-JSON response: ${text.slice(0, 200)}`, url);
    }
    if (res.status >= 500) throw new HctError(`HTTP${res.status}`, body.message ?? 'server error', url);
    return body;
  }

  private async refreshToken(): Promise<void> {
    const body = (await this.request(`${this.opts.baseUrl}/api/hccgw/platform/v1/token/get`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appKey: this.opts.appKey, secretKey: this.opts.secretKey }),
    })) as Envelope<{ accessToken: string; expireTime: number | string; areaDomain?: string }>;
    if (body.errorCode !== '0' || !body.data?.accessToken) {
      throw new HctError(body.errorCode ?? 'UNKNOWN', body.message ?? 'token/get failed', 'token/get');
    }
    const exp = Number(body.data.expireTime);
    this.token = body.data.accessToken;
    this.areaDomain = (body.data.areaDomain || this.opts.baseUrl).replace(/\/+$/, '');
    // expireTime is documented as a Unix timestamp (seconds in the example); accept ms too.
    this.expiresAt = exp > 1e12 ? exp : exp > 0 ? exp * 1000 : Date.now() + 7 * 24 * 3600 * 1000;
  }

  private async ensureToken(force = false): Promise<void> {
    if (!force && this.token && this.expiresAt - Date.now() > REFRESH_BEFORE_MS) return;
    if (!this.refreshing) this.refreshing = this.refreshToken().finally(() => (this.refreshing = null));
    await this.refreshing;
  }

  async call<T = unknown>(path: string, body: unknown = {}, method: 'POST' | 'GET' = 'POST'): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      await this.ensureToken(attempt > 0);
      const res = await this.request(`${this.areaDomain}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Token: this.token },
        body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
      });
      const code = String(res.errorCode ?? '');
      if (code === '0') return (res.data ?? res.Data) as T;
      if (TOKEN_ERRORS.has(code) && attempt === 0) continue; // refresh token once and retry
      throw new HctError(code || 'UNKNOWN', res.message ?? res.errorMsg ?? res.Message ?? 'request failed', path);
    }
  }
}
