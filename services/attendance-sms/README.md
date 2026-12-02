# attendance-sms: check-in/check-out SMS for Hik-Connect for Teams

A small service that texts employees when they **check in or out** on a Hik-Connect for Teams (HCT) attendance terminal, through **the SMS gateway of your choice**.

> *"Hi Jane, you checked IN at Head Office at 08:02 on 01 Dec."*

It implements the design in [docs/use-cases/attendance-sms-notifications.md](../../docs/use-cases/attendance-sms-notifications.md).

- **No runtime dependencies.** Runs on Node.js ≥ 22.18 using built-in TypeScript type stripping, `fetch`, `node:http`, `node:sqlite` and `node:test`.
- **Any SMS gateway.** Built-in adapters for Africa's Talking, Celcom Africa and Twilio, a generic HTTP adapter for everything else, and a small interface for adding your own. Pick one with `SMS_PROVIDER`.
- **Webhook or polling** intake from HCT.
- **Durable SQLite inbox** with idempotent processing, so duplicate deliveries never cause duplicate SMS.
- **Safety rules:** successful authentications only, cool-down between repeats, stale-event guard for devices that were offline, a daily cap per person, and retries with backoff for temporary gateway errors.
- **Dry-run mode by default.** Nothing is sent until you set `SMS_DRY_RUN=false`.

## How it works

```mermaid
flowchart LR
  T[Terminal] --> H[HCT]
  H -- "webhook POST /hct<br/>or rawmsg polling" --> I[(SQLite inbox)]
  I --> P["Processor<br/>granted? check-in/out?<br/>cool-down / cap / stale<br/>phone (event → persons/get)"]
  P --> C["SMS gateway<br/>(SMS_PROVIDER)"]
```

| File | Role |
|---|---|
| `src/index.ts` | Starts intake (webhook server or poller) and the worker |
| `src/hct/client.ts` | HCT OpenAPI client: token cache and refresh, 5 req/s throttle |
| `src/hct/events.ts` | Normalises webhook and polled authentication events |
| `src/hct/signature.ts` | `X-Hook-Signature` HMAC verification |
| `src/hct/poller.ts` | Subscribe → pull → store → `complete` loop |
| `src/server.ts` | Webhook endpoint (GET verification and POST batches) and `/healthz` |
| `src/processor.ts` | The business rules |
| `src/sms/index.ts` | Picks the adapter from `SMS_PROVIDER` |
| `src/sms/provider.ts` | The `SmsProvider` interface, dry-run provider, shared HTTP helper |
| `src/sms/africastalking.ts`, `celcom.ts`, `twilio.ts`, `http.ts` | Gateway adapters |
| `src/sms/text.ts` | Phone normalisation (`2547…`), GSM-7 clean-up, templates |
| `src/store.ts` | SQLite inbox, notification log, cool-downs, caps, phone cache |
| `src/cli.ts` | Admin commands |

## Before you start

Have these ready. Each takes anywhere from minutes (Node.js) to a few days (AK/SK, sender ID), so request them early.

| # | What | Where to get it | Check |
|---|---|---|---|
| 1 | **Node.js 22.18 or newer** | [nodejs.org](https://nodejs.org) (LTS) | `node -v` prints `v22.18.0` or higher |
| 2 | **HCT account** with attendance terminals added and **online** | Your installer, or the HCT web portal | Terminals show as online in HCT |
| 3 | Staff added as **persons with phone numbers**, in an **access level** that includes the terminals | HCT web client → Person / Access Level | A test swipe is **granted** on the terminal |
| 4 | Terminals set up to report **check-in / check-out** (optional but recommended) | Terminal attendance mode, or HCT attendance rules ([design doc §2](../../docs/use-cases/attendance-sms-notifications.md#2-prerequisites-in-hik-connect-for-teams)) | Step 5 below shows `attendanceStatus` 1 or 2 |
| 5 | **HCT OpenAPI AK/SK** | Hikvision technical support or your distributor | Step 3 below |
| 6 | An **SMS gateway account**: API credentials, an **approved sender ID**, and credit. Any gateway works ([supported options](#sms-gateways)) | Your SMS provider | Step 4 below |

## Setup, step by step

Commands are shown for **macOS/Linux (bash)** and **Windows (PowerShell)** where they differ. Run everything from the `services/attendance-sms` folder.

### Step 1: Get the code and run the tests

```bash
git clone https://github.com/mwandotheboss/Hik-Connect-Integrations.git
cd Hik-Connect-Integrations/services/attendance-sms
npm test
```

✅ **Expected:** `# pass 39` and `# fail 0`. No `npm install` is needed to run the service, because it has no runtime dependencies. Run `npm install` only if you want `npm run typecheck` or editor type hints.

### Step 2: Create your `.env`

```bash
cp .env.example .env              # macOS / Linux
```

```powershell
Copy-Item .env.example .env       # Windows PowerShell
```

Open `.env` and fill in at least:

```ini
HCT_BASE_URL=https://ieu-team.hikcentralconnect.com   # your region's HCT address
HCT_APP_KEY=...                                      # AK from Hikvision
HCT_SECRET_KEY=...                                   # SK from Hikvision
SMS_PROVIDER=...                                     # africastalking | celcom | http | twilio
```

Then fill in the block for your gateway in `.env`. Only that block is needed; see [SMS gateways](#sms-gateways).

Leave `SMS_DRY_RUN=true` for now. Every other setting is explained in [.env.example](.env.example) and in [Configuration](#configuration) below. `.env` is in `.gitignore`, so it won't be committed.

### Step 3: Check the HCT connection

```bash
npm run cli -- hct:check
npm run cli -- devices
```

✅ **Expected:** `hct:check` prints `"ok": true`, and `devices` prints a table of your terminals with `serialNo` and `online: yes`.

❌ If it fails, the error shows an HCT code such as `OPEN000007`. See [Troubleshooting → Tokens and API calls](../../docs/troubleshooting.md#tokens-and-api-calls).

Write down the terminals' `serialNo` values. You'll need them if the terminals don't report check-in/check-out (step 5).

### Step 4: Check your SMS gateway

```bash
npm run cli -- sms:test 0712345678 "Hello from the attendance service"
npm run cli -- sms:balance                 # if your adapter supports it
npm run cli -- sms:dlr <messageId>        # if your adapter supports it
```

✅ **Expected:** `sms:test` prints the provider, the number it sent to and a `messageId`, and the SMS arrives on the phone. `sms:test` **always sends**, even in dry-run mode, so use your own number.

❌ If it fails, see [Troubleshooting → SMS gateway](../../docs/troubleshooting.md#sms-gateway).

### Step 5: Run in dry-run mode and swipe a terminal

Start with **polling**, which needs no public URL:

```bash
npm start            # HCT_DELIVERY=poll is the default
```

✅ **Expected:** a log line `attendance-sms started` with `"dryRun":true`, then `subscribed to authentication messages`.

Now check in at a terminal. Within a few seconds you should see `poll batch stored`, then `event processed`. In a **second terminal window**, run:

```bash
npm run cli -- status
```

Each event is listed with its `status` and `detail`:

- `SENT` (in dry-run mode, the SMS was logged instead of sent): it works. Go to step 6.
- `SKIPPED no_direction` or `not_first_swipe_of_day`: your terminals don't report check-in/check-out. Map them in `.env` using the serials from step 3, for example `DEVICE_DIRECTIONS=FZ8954256:IN,FZ8954257:OUT`, then restart.
- `SKIPPED no_phone`: add the person's phone number in HCT. Check it with `npm run cli -- person <personId>`.
- Anything else: see [Event outcomes](#event-outcomes-npm-run-cli----status).

No events at all? See [Troubleshooting → Events not arriving](../../docs/troubleshooting.md#events-not-arriving).

> 💡 No terminal to hand? Replay the sample payloads instead: `npm run cli -- simulate fixtures/webhook-checkin.json` and `npm run cli -- simulate fixtures/poll-checkout.json`.

### Step 6: Go live

Set `SMS_DRY_RUN=false` in `.env`, restart with `npm start`, and swipe again. The employee should get the SMS within a few seconds.

Keep an eye on it with:

```bash
npm run cli -- status        # inbox counts + the last 20 events with outcome and reason
```

Then work through the [production checklist](#production-checklist).

### Optional: switch to a webhook (lower latency)

Polling is fine for most sites. A webhook delivers events a little faster, but needs a public **HTTPS** URL. In production, put the service behind a reverse proxy (Nginx, Caddy, a cloud load balancer). For testing, use a tunnel such as `cloudflared tunnel --url http://localhost:8080`.

1. In `.env`, set `HCT_DELIVERY=webhook` and `HCT_WEBHOOK_SECRET` to 8–32 letters and digits.
2. Start the service **first**, because HCT verifies the URL with a GET request when you save it:

   ```bash
   npm start
   ```

3. In a second window, register the URL and subscribe:

   ```bash
   npm run cli -- webhook:save https://your-host.example.com/hct
   npm run cli -- subscribe
   ```

4. Check it: `curl https://your-host.example.com/healthz` should return `{"ok":true,...}`.

> ⚠️ After you configure a webhook, HCT may stop delivering to polling. Moving back from webhook to polling may need Hikvision support. See [Receiving events](../../docs/guides/receiving-events.md#two-delivery-modes-polling-vs-webhook).

## CLI commands

Run `npm run cli` with no arguments to list them.

| Command | What it does |
|---|---|
| `hct:check` | Checks the HCT address and AK/SK with a real API call |
| `devices [search]` | Lists HCT devices with serial numbers and online status |
| `person <personId>` | Shows a person from HCT, to check the phone number |
| `subscribe` / `unsubscribe` | Starts or stops the "access granted" message subscription (the poller subscribes automatically) |
| `webhook:save <url>` / `webhook:query` / `webhook:delete` | Manages the HCT webhook |
| `sms:test <phone> [message]` | Sends a real test SMS through `SMS_PROVIDER` (ignores dry-run) |
| `sms:balance` | Shows the gateway balance (Africa's Talking, Celcom, Twilio) |
| `sms:dlr <messageId>` | Shows a delivery report (Celcom, Twilio) |
| `simulate <payload.json>` | Replays a saved HCT payload in dry-run, without touching the database |
| `status` | Shows inbox counts and the last 20 events with their outcome |

## Configuration

All settings are environment variables, documented in [.env.example](.env.example). The most important:

| Variable | Default | Meaning |
|---|---|---|
| `HCT_DELIVERY` | `poll` | `poll` or `webhook` |
| `SMS_DRY_RUN` | `true` | Log instead of sending |
| `SMS_PROVIDER` | – | `africastalking`, `celcom`, `http` or `twilio` (see [SMS gateways](#sms-gateways)) |
| `DEFAULT_COUNTRY_CODE` | `254` | Turns `07…` / `01…` into `2547…` / `2541…` |
| `SITE_TIMEZONE` | `Africa/Nairobi` | Time shown in messages; defines "today" |
| `COOLDOWN_SECONDS` | `120` | Ignore repeat swipes in the same direction |
| `STALE_EVENT_MINUTES` | `15` | Don't text for late uploads from devices that were offline |
| `MAX_SMS_DELAY_MINUTES` | `60` | Stop retrying once the swipe is this old |
| `MAX_SMS_PER_PERSON_PER_DAY` | `10` | Safety cap |
| `DEVICE_DIRECTIONS` | – | `SERIAL:IN,SERIAL:OUT` for terminals that don't report check-in/out |
| `FALLBACK_DIRECTION` | `first-swipe-in` | When there is no status and no mapping: first swipe of the day = IN; or `none` |
| `TEMPLATE_IN` / `TEMPLATE_OUT` | see `.env.example` | `{firstName} {lastName} {fullName} {site} {time} {date}` |

## Event outcomes (`npm run cli -- status`)

| Status | Detail | Meaning |
|---|---|---|
| `SENT` | – | SMS accepted by the gateway (`sms_id` = the gateway's message ID) |
| `SKIPPED` | `auth_not_successful`, `event_type_N_not_granted` | Not a successful "access granted" event |
| `SKIPPED` | `attendance_status_3`–`6` | Break or overtime swipe (no SMS by design) |
| `SKIPPED` | `not_first_swipe_of_day`, `no_direction` | Status 0, and the fallback rules said no |
| `SKIPPED` | `cooldown`, `daily_cap` | Anti-spam rules |
| `SKIPPED` | `stale_offline_event`, `too_old` | Swipe happened too long ago |
| `SKIPPED` | `no_phone` | No usable phone number in the event or in HCT |
| `PENDING` | `sms_failed: …` | Waiting to retry: a temporary gateway error, low credit, a network error, HTTP 429 or 5xx |
| `FAILED` | `sms_failed: …` | Permanent error, such as an invalid sender ID, an invalid number or bad credentials. The code is the gateway's own |

## SMS gateways

Set `SMS_PROVIDER` and the matching variables in `.env` ([.env.example](.env.example) lists them all). Adapters are listed alphabetically; none is preferred.

| `SMS_PROVIDER` | Gateway | Variables | Balance / delivery report |
|---|---|---|---|
| `africastalking` | Africa's Talking | `AT_USERNAME`, `AT_API_KEY`, optional `AT_SENDER_ID`, `AT_BASE_URL` (sandbox) | Balance |
| `celcom` | Celcom Africa | `CELCOM_API_KEY`, `CELCOM_PARTNER_ID`, `CELCOM_SHORTCODE` | Both |
| `http` | **Any other gateway**, or your own relay | `SMS_HTTP_URL`, optional `SMS_HTTP_AUTHORIZATION`, `SMS_HTTP_FROM` | – |
| `twilio` | Twilio | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | Both |

What every adapter gets: the number as international digits (`254712345678`; adapters that need `+` add it), and text already cleaned to GSM-7 (accents and smart quotes converted). Messages longer than one segment (160 characters) are logged as a warning.

### The generic `http` adapter

Use it for a gateway without a built-in adapter, usually through a small relay (a serverless function, for example) that translates the request:

```http
POST {SMS_HTTP_URL}
Authorization: {SMS_HTTP_AUTHORIZATION}
Content-Type: application/json

{ "to": "254712345678", "toE164": "+254712345678", "message": "Hi Jane, you checked IN...", "from": "ACME", "reference": "FZ1:1234" }
```

Any 2xx response counts as accepted. If the body is JSON with `messageId`, `id` or `message_id`, that's stored as the message ID. HTTP 429 and 5xx are retried; other errors are permanent.

### Using another SMS gateway

To add a native adapter:

1. Create `src/sms/<gateway>.ts` with a class implementing `SmsProvider` from [`src/sms/provider.ts`](src/sms/provider.ts). `send()` returns `{ messageId }` or throws `SmsError(code, message, retryable)`. Mark low-credit and temporary errors as retryable so messages go out later.
2. Add it to `SMS_ADAPTERS` in [`src/sms/index.ts`](src/sms/index.ts), with its required variables.
3. Document the variables in `.env.example`, and add tests next to [`test/sms-adapters.test.ts`](test/sms-adapters.test.ts).

Pull requests with new adapters are welcome.

### Gateway notes

- **Africa's Talking:** use `AT_USERNAME=sandbox` with `AT_BASE_URL=https://api.sandbox.africastalking.com` to test without sending real SMS. Status codes 100–102 mean accepted; 405 (insufficient balance) is retried.
- **Celcom Africa:** its docs are inconsistent on the phone format (`2547…` vs `07…`) and spell the status field `respose-code` in one sample. The adapter sends `2547…` and accepts both spellings. Delivery-report and balance formats aren't documented, so the CLI prints them raw.
- **Twilio:** `TWILIO_FROM` can be a number, an alphanumeric sender ID (where the destination country allows it) or a Messaging Service SID (`MG…`).

## Production checklist

- [ ] `.env` stored as a secret (never committed). Use a strong `HCT_WEBHOOK_SECRET`.
- [ ] Run under a process manager (systemd, PM2, Docker, a container platform) with restart on failure.
- [ ] Put `DB_PATH` on persistent storage, and back it up if you need the notification log for audits.
- [ ] Expose only the webhook path publicly, over HTTPS.
- [ ] Alert on `FAILED` rows and on low SMS credit (most adapters retry while credit is low, so messages pile up as `PENDING`).
- [ ] Confirm staff consent for SMS and set a retention period for the notification log (it contains personal data).
- [ ] Optional: a nightly reconciliation against HCT's Total Time Card report ([design doc §9](../../docs/use-cases/attendance-sms-notifications.md#9-reconciliation-and-reporting)), which is not implemented yet.
