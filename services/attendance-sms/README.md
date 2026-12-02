# attendance-sms: check-in/check-out SMS for Hik-Connect for Teams (Celcom Africa)

A small service that texts employees when they **check in or out** on a Hik-Connect for Teams (HCT) attendance terminal, using the **[Celcom Africa](https://celcomafrica.com/developers) SMS API**.

> *"Hi Jane, you checked IN at Head Office at 08:02 on 01 Dec."*

It implements the design in [docs/use-cases/attendance-sms-notifications.md](../../docs/use-cases/attendance-sms-notifications.md).

- **No runtime dependencies.** Runs on Node.js ≥ 22.18 using built-in TypeScript type stripping, `fetch`, `node:http`, `node:sqlite` and `node:test`.
- **Webhook or polling** intake from HCT.
- **Durable SQLite inbox** with idempotent processing, so duplicate deliveries never cause duplicate SMS.
- **Safety rules:** successful authentications only, cool-down between repeats, stale-event guard for devices that were offline, a daily cap per person, and retries with backoff for temporary Celcom errors.
- **Dry-run mode by default.** Nothing is sent until you set `SMS_DRY_RUN=false`.

## How it works

```mermaid
flowchart LR
  T[Terminal] --> H[HCT]
  H -- "webhook POST /hct<br/>or rawmsg polling" --> I[(SQLite inbox)]
  I --> P["Processor<br/>granted? check-in/out?<br/>cool-down / cap / stale<br/>phone (event → persons/get)"]
  P --> C["Celcom<br/>POST /sendsms/"]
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
| `src/sms/celcom.ts` | Celcom client: send, delivery report, balance |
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
| 6 | **Celcom Africa** API key, Partner ID, an **approved sender ID**, and SMS credit | [celcomafrica.com](https://celcomafrica.com) dashboard → "GET API KEY & PARTNER ID" | Step 4 below |

## Setup, step by step

Commands are shown for **macOS/Linux (bash)** and **Windows (PowerShell)** where they differ. Run everything from the `services/attendance-sms` folder.

### Step 1: Get the code and run the tests

```bash
git clone https://github.com/mwandotheboss/Hik-Connect-Integrations.git
cd Hik-Connect-Integrations/services/attendance-sms
npm test
```

✅ **Expected:** `# pass 32` and `# fail 0`. No `npm install` is needed to run the service, because it has no runtime dependencies. Run `npm install` only if you want `npm run typecheck` or editor type hints.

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
CELCOM_API_KEY=...
CELCOM_PARTNER_ID=...
CELCOM_SHORTCODE=...                                 # your approved sender ID
```

Leave `SMS_DRY_RUN=true` for now. Every other setting is explained in [.env.example](.env.example) and in [Configuration](#configuration) below. `.env` is in `.gitignore`, so it won't be committed.

### Step 3: Check the HCT connection

```bash
npm run cli -- hct:check
npm run cli -- devices
```

✅ **Expected:** `hct:check` prints `"ok": true`, and `devices` prints a table of your terminals with `serialNo` and `online: yes`.

❌ If it fails, the error shows an HCT code such as `OPEN000007`. See [Troubleshooting → Tokens and API calls](../../docs/troubleshooting.md#tokens-and-api-calls).

Write down the terminals' `serialNo` values. You'll need them if the terminals don't report check-in/check-out (step 5).

### Step 4: Check Celcom

```bash
npm run cli -- sms:balance
npm run cli -- sms:test 0712345678 "Hello from the attendance service"
npm run cli -- sms:dlr <messageid from the previous command>
```

✅ **Expected:** `sms:test` prints the number it sent to and a `messageId`, and the SMS arrives on the phone. `sms:test` **always sends**, even in dry-run mode, so use your own number.

❌ If it fails, look up the code in [Troubleshooting → Celcom Africa SMS](../../docs/troubleshooting.md#celcom-africa-sms).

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
| `sms:test <phone> [message]` | Sends a real test SMS through Celcom (ignores dry-run) |
| `sms:balance` | Shows the Celcom balance |
| `sms:dlr <messageId>` | Shows the Celcom delivery report |
| `simulate <payload.json>` | Replays a saved HCT payload in dry-run, without touching the database |
| `status` | Shows inbox counts and the last 20 events with their outcome |

## Configuration

All settings are environment variables, documented in [.env.example](.env.example). The most important:

| Variable | Default | Meaning |
|---|---|---|
| `HCT_DELIVERY` | `poll` | `poll` or `webhook` |
| `SMS_DRY_RUN` | `true` | Log instead of sending |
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
| `SENT` | – | SMS accepted by Celcom (`sms_id` = Celcom `messageid`) |
| `SKIPPED` | `auth_not_successful`, `event_type_N_not_granted` | Not a successful "access granted" event |
| `SKIPPED` | `attendance_status_3`–`6` | Break or overtime swipe (no SMS by design) |
| `SKIPPED` | `not_first_swipe_of_day`, `no_direction` | Status 0, and the fallback rules said no |
| `SKIPPED` | `cooldown`, `daily_cap` | Anti-spam rules |
| `SKIPPED` | `stale_offline_event`, `too_old` | Swipe happened too long ago |
| `SKIPPED` | `no_phone` | No usable phone number in the event or in HCT |
| `PENDING` | `sms_failed: …` | Waiting to retry (Celcom `4090`, `1004`, `1005`, `1007`, network or HTTP 5xx) |
| `FAILED` | `sms_failed: 1001/1003/1006…` | Permanent error: invalid sender ID, invalid number, bad credentials |

## Celcom API notes

This client follows [celcomafrica.com/developers](https://celcomafrica.com/developers):

- Sends with `POST https://isms.celcomafrica.com/api/services/sendsms/` and JSON `{apikey, partnerID, shortcode, mobile, message, pass_type: "plain"}`.
- **Phone format:** the docs aren't consistent (`2547…` in the parameter table, `07…` in code samples). The service always sends international digits without `+`, e.g. `254712345678`. Verify this with your first `sms:test`.
- The sample response spells the status field `respose-code` (sic) in one place and `response-code` in others. Both are accepted.
- Messages must be GSM-7. Text is cleaned automatically (accents and smart quotes are converted), and messages longer than one segment (160 characters) are logged as a warning.
- Delivery-report and balance response formats aren't documented, so the CLI prints them raw.

## Production checklist

- [ ] `.env` stored as a secret (never committed). Use a strong `HCT_WEBHOOK_SECRET`.
- [ ] Run under a process manager (systemd, PM2, Docker, a container platform) with restart on failure.
- [ ] Put `DB_PATH` on persistent storage, and back it up if you need the notification log for audits.
- [ ] Expose only the webhook path publicly, over HTTPS.
- [ ] Alert on `FAILED` rows and on Celcom code `1004` (low credits).
- [ ] Confirm staff consent for SMS and set a retention period for the notification log (it contains personal data).
- [ ] Optional: a nightly reconciliation against HCT's Total Time Card report ([design doc §9](../../docs/use-cases/attendance-sms-notifications.md#9-reconciliation-and-reporting)), which is not implemented yet.
