# Webhooks (push delivery)

With a webhook, HCT pushes alarm and message batches to your HTTPS endpoint instead of you polling for them. Read [Receiving events](receiving-events.md) first. It explains the two queues, subscriptions, and why you should pick either push or pull for an account.

## Integration flow

```mermaid
sequenceDiagram
  participant B as Your backend
  participant H as HCT OpenAPI
  B->>H: POST /api/hccgw/webhook/v1/config/save {callbackUrl, signSecret,...}
  H->>B: GET callbackUrl (X-Hook-Batch-Id, X-Hook-Timestamp)
  B-->>H: 200 + X-Hook-Signature: sha256=HMAC(signSecret, ts + "." + batchId)
  H-->>B: {errorCode: "0"} (config saved only if the signature is valid)
  B->>H: POST /api/hccgw/rawmsg/v1/mq/subscribe and/or alarm/v1/mq/subscribe
  loop on every event batch
    H->>B: POST callbackUrl {batchId, list[]} + X-Hook-* headers
    B->>B: verify signature + timestamp, store batch
    B-->>H: 2xx within 5 s
  end
```

## Configuration APIs

| API | Purpose |
|---|---|
| `POST /api/hccgw/webhook/v1/config/save` | Create or update the configuration (one per account) |
| `POST /api/hccgw/webhook/v1/config/query` | Read the current configuration |
| `POST /api/hccgw/webhook/v1/config/delete` | Remove it |

`config/save` body:

| Field | Req. | Notes |
|---|---|---|
| `callbackUrl` | Yes | HTTPS only, ≤ 256 chars. Must accept **GET** (verification) and **POST** (events). |
| `retryTimes` | No | −1 to 5; default 3. **−1 = retry without limit for 2 hours.** |
| `retryDelay` | No | Milliseconds between retries. |
| `signSecret` | No | 8–32 letters and digits. Used to sign requests. **Defaults to your SK if omitted.** Set your own, so the SK never has to live in the webhook service. |

```json
{ "callbackUrl": "https://hooks.example.com/hct", "retryTimes": 5, "retryDelay": 2000, "signSecret": "Abc123Def456Ghi7" }
```

After the retries are used up, messages are dropped from push, but HCT keeps them for **1 month**. Technical support can re-push them.

## Security: signature verification

All requests to your endpoint carry:

| Header | Meaning |
|---|---|
| `X-Hook-Batch-Id` | Random string. On POST, equals `batchId` in the body |
| `X-Hook-Timestamp` | Request time (the vendor sample uses epoch **milliseconds**) |
| `X-Hook-Signature` | `sha256=<hex>` (on POST from HCT; on GET you must **return** it) |

**Signature algorithm**

```
message   = X-Hook-Timestamp + "." + X-Hook-Batch-Id
signature = "sha256=" + hex( HMAC_SHA256(key = signSecret, data = message) )
```

The signature covers the timestamp and batch ID, **not the body**. To guard against tampering and replay:

1. Recompute the signature and compare it in **constant time**.
2. Reject timestamps more than about **60 seconds** from your clock (the vendor recommends ≤ 1 minute).
3. Check that the body's `batchId` equals `X-Hook-Batch-Id`.
4. Keep the `batchId`s you've seen for a while and drop repeats.
5. Accept only HTTPS, and optionally allow-list HCT's egress IPs if support can give them to you.

### URL verification handshake (GET)

When you call `config/save` (create *or* update), HCT first sends an HTTPS **GET** to `callbackUrl` with `X-Hook-Batch-Id` and `X-Hook-Timestamp`. Your endpoint must respond with an `X-Hook-Signature` header computed as above. The configuration is saved only if that signature checks out.

## Reference handler (Node.js / Express)

```ts
// webhook-server.ts
import express from 'express';
import crypto from 'node:crypto';

const SIGN_SECRET = process.env.HCT_WEBHOOK_SECRET!; // same value as signSecret (or your SK if you left it empty)
const MAX_SKEW_MS = 60_000;

function sign(ts: string, batchId: string) {
  return 'sha256=' + crypto.createHmac('sha256', SIGN_SECRET).update(`${ts}.${batchId}`, 'utf8').digest('hex');
}
function freshEnough(ts: string) {
  const n = Number(ts);
  const ms = n > 1e12 ? n : n * 1000; // accept ms or s
  return Number.isFinite(n) && Math.abs(Date.now() - ms) <= MAX_SKEW_MS;
}
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a), bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

const app = express();
app.use(express.json({ limit: '5mb' }));

// 1) URL verification on config/save
app.get('/hct', (req, res) => {
  const batchId = req.header('X-Hook-Batch-Id') ?? '';
  const ts = req.header('X-Hook-Timestamp') ?? '';
  if (!batchId || !ts) return res.sendStatus(400);
  res.set('X-Hook-Signature', sign(ts, batchId)).sendStatus(200);
});

// 2) Event delivery
app.post('/hct', async (req, res) => {
  const batchId = req.header('X-Hook-Batch-Id') ?? '';
  const ts = req.header('X-Hook-Timestamp') ?? '';
  const sig = req.header('X-Hook-Signature') ?? '';
  if (!freshEnough(ts) || !safeEqual(sig, sign(ts, batchId)) || req.body?.batchId !== batchId) {
    return res.sendStatus(401);
  }
  // Acknowledge fast (5 s timeout): persist / enqueue, then process asynchronously.
  await enqueue(req.body); // e.g. insert into a DB table or push to a queue, keyed by batchId
  res.sendStatus(200);
});

async function enqueue(batch: { batchId: string; list: any[] }) {
  /* your durable queue here */
}

app.listen(8080);
```

The same signature in Python, for reference:

```python
import hmac, hashlib
def sign(secret: str, ts: str, batch_id: str) -> str:
    return "sha256=" + hmac.new(secret.encode(), f"{ts}.{batch_id}".encode(), hashlib.sha256).hexdigest()
```

## Payload

```jsonc
{
  "batchId": "406c44ec5ac34d72842f8c724b5c6684",
  "list": [
    { "type": "event", "basicInfo": { "eventType": "110013", ... }, "data": { "openDoorInfo": { ... } } },
    { "type": "alarm", "guid": "...", "eventSource": { "eventType": "10000", ... }, "alarmRule": { ... } }
  ]
}
```

- `type: "event"` items are **messages** (same structure as polled `Event(1)`). See [event shapes](receiving-events.md#event-shapes-you-will-see).
- `type: "alarm"` items are **alarms** ([`AlarmMsg`](../reference/objects.md#alarmmsg-a320)).

## Operational tips

- **Respond within 5 seconds.** Do slow work (lookups, SMS, database fan-out) after you return 2xx.
- **Return non-2xx only when you want a retry.** A 2xx for a batch you couldn't store means that batch is lost.
- **Local testing:** expose your dev server with an HTTPS tunnel (for example `cloudflared` or `ngrok`). The handshake runs as soon as you call `config/save`, so your server must be up first.
- **Updating the URL** re-runs the GET handshake. The old URL is replaced (one configuration per account).
- **Monitoring:** alert when no batch has arrived for longer than your normal quiet period, and when you return non-2xx responses.
