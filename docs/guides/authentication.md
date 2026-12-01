# Authentication and API conventions

Every HCT OpenAPI call follows the same rules. Get these right once, in a small client wrapper, and the rest of the integration is plain request/response mapping.

## Request rules

| Rule | Value |
|---|---|
| Transport | HTTPS |
| Base URL | `{areaDomain}` from the token response |
| Methods | `POST` for almost everything; `GET` for a few read-only system endpoints |
| Body | JSON, UTF-8, `Content-Type: application/json` |
| Auth header | `Token: <accessToken>` (the header name is literally `Token`, not `Authorization`) |
| Rate limit | **≤ 5 requests per second** |
| Client certificate | Not required |
| Permissions | Your account must be allowed to call each API; otherwise you get a permission error |

## Token lifecycle

```mermaid
sequenceDiagram
  participant S as Your backend
  participant H as HCT OpenAPI
  S->>H: POST /api/hccgw/platform/v1/token/get {appKey, secretKey}
  H-->>S: accessToken, expireTime, areaDomain
  Note over S: Cache token + areaDomain (shared by all workers)
  loop Every API call
    S->>H: POST {areaDomain}/api/... (Token header)
    H-->>S: {errorCode: "0", data}
  end
  Note over S: Before expiry, or on OPEN000006 / OPEN000007
  S->>H: POST token/get again
  H-->>S: same or new token, validity reset to 7 days
```

- **Validity:** 7 days. Calling `token/get` again within that window restores the remaining validity to 7 days.
- **`expireTime`:** a Unix timestamp. The guide's example (`1655193135`) is in **seconds**. Handle both seconds and milliseconds defensively: if the value is above `1e12`, it is milliseconds.
- **Refresh policy (recommended):** refresh when less than 24 hours remain, and immediately on `OPEN000006` (token expired) or `OPEN000007` (token exception). Then retry the failed call once.
- **Share one token** per AK across all your processes, for example through Redis or a database row with a lock. Many workers each calling `token/get` wastes your rate limit and can invalidate each other's tokens.
- **Errors:** a wrong SK returns `"SECRET_KEY_NOT_EQUALS{OPEN300002}"`.

## Response envelope

```json
{ "errorCode": "0", "message": "only on failure", "data": { } }
```

- `errorCode` is a **string**. `"0"` means success. Always check it: failures can still come back with HTTP 200.
- Some endpoints use `errorMsg` or `Message` instead of `message`. Read all three.
- Codes are prefixed by the layer that produced them: `OPEN…` (gateway/auth), `CCF…` (core/person data), `VMS…` (video intercom/ANPR), `THD_ISAPI_…` (device). See [Error codes](../reference/error-codes.md).

## Pagination

Two styles exist, so check each endpoint's reference:

| Style | Request | Response |
|---|---|---|
| Most APIs | `pageIndex` (from 1), `pageSize` | `totalCount` or `totalNum`, sometimes `moreData` (0/1) |
| Intercom APIs | `pageNum`, `pageSize` | `totalNum` |
| Maintenance | `page`, `pageSize` | varies |
| Passing-vehicle search | `searchAfter` cursor | cursor for the next page |

Page sizes are usually limited to 1–200 or 1–500 (`OPEN000025`).

## Time formats

- Most request times are ISO 8601 with an offset: `2024-01-31T09:00:00+03:00`.
- Some video and playback APIs use `yyyy-MM-dd HH:mm:ss`.
- Some fields are epoch milliseconds (for example person validity in `PersonInfo`).
- Searches can be limited to a 1-day window (`OPEN000027`), so split long ranges into days.

See [Time and date formats](../reference/time-formats.md).

## Reference client (TypeScript / Node 18+)

A minimal client wrapper that handles the base URL, token caching, refresh-on-expiry, throttling and error checking. Every snippet in these docs assumes something like it.

```ts
// hct-client.ts
type HctResponse<T> = { errorCode: string; message?: string; errorMsg?: string; Message?: string; data?: T };

export class HctError extends Error {
  constructor(public code: string, message: string, public path: string) { super(`${code}: ${message} (${path})`); }
}

export class HctClient {
  private token?: string;
  private areaDomain?: string;
  private expiresAtMs = 0;
  private refreshing?: Promise<void>;
  private nextSlot = 0; // simple client-side throttle: max 5 req/s

  constructor(private opts: { baseUrl: string; appKey: string; secretKey: string; timeoutMs?: number }) {}

  private async throttle() {
    const now = Date.now();
    const wait = Math.max(0, this.nextSlot - now);
    this.nextSlot = Math.max(now, this.nextSlot) + 200; // 200 ms spacing = 5 req/s
    if (wait) await new Promise(r => setTimeout(r, wait));
  }

  private async refreshToken() {
    await this.throttle();
    const res = await fetch(`${this.opts.baseUrl}/api/hccgw/platform/v1/token/get`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appKey: this.opts.appKey, secretKey: this.opts.secretKey }),
      signal: AbortSignal.timeout(this.opts.timeoutMs ?? 15000),
    });
    const body = (await res.json()) as HctResponse<{ accessToken: string; expireTime: number; areaDomain?: string }>;
    if (body.errorCode !== '0' || !body.data) throw new HctError(body.errorCode, body.message ?? 'token/get failed', 'token/get');
    const exp = Number(body.data.expireTime);
    this.token = body.data.accessToken;
    this.areaDomain = (body.data.areaDomain || this.opts.baseUrl).replace(/\/$/, '');
    this.expiresAtMs = exp > 1e12 ? exp : exp * 1000;
  }

  private async ensureToken(force = false) {
    const soon = Date.now() + 24 * 3600 * 1000;
    if (!force && this.token && this.expiresAtMs > soon) return;
    this.refreshing ??= this.refreshToken().finally(() => (this.refreshing = undefined));
    await this.refreshing;
  }

  async call<T = unknown>(path: string, body?: unknown, method: 'POST' | 'GET' = 'POST', retried = false): Promise<T> {
    await this.ensureToken();
    await this.throttle();
    const res = await fetch(`${this.areaDomain}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Token: this.token! },
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
      signal: AbortSignal.timeout(this.opts.timeoutMs ?? 15000),
    });
    if (res.status >= 500 && !retried) return this.call(path, body, method, true);
    const json = (await res.json()) as HctResponse<T>;
    if (json.errorCode === '0') return json.data as T;
    if ((json.errorCode === 'OPEN000006' || json.errorCode === 'OPEN000007') && !retried) {
      await this.ensureToken(true);
      return this.call(path, body, method, true);
    }
    throw new HctError(json.errorCode, json.message ?? json.errorMsg ?? json.Message ?? 'request failed', path);
  }
}

// usage
// const hct = new HctClient({ baseUrl: process.env.HCT_BASE_URL!, appKey: process.env.HCT_APP_KEY!, secretKey: process.env.HCT_SECRET_KEY! });
// const devices = await hct.call('/api/hccgw/resource/v1/devices/get', { pageIndex: 1, pageSize: 50 });
```

> In production, keep the token in shared storage (Redis or a database) instead of instance memory if you run more than one process, and swap the naive throttle for a shared rate limiter.

## Security checklist

- AK/SK and tokens live only on servers you control.
- The token gives full API access to the account. Treat it like the SK: don't log it, and don't send it to browsers. For mobile apps, see the [mobile security notes](../mobile/README.md#security-model).
- Rotate the AK/SK through Hikvision support if you suspect a leak.
- Scope network egress: your backend only needs HTTPS to your `areaDomain`.
