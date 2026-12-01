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

## Prerequisites

1. **HCT:** attendance terminals added and online. Staff added as persons **with phone numbers** and assigned to an access level that includes the terminals. Terminals or attendance rules configured so events carry check-in/check-out (`attendanceStatus` 1/2). See [section 2 of the design doc](../../docs/use-cases/attendance-sms-notifications.md#2-prerequisites-in-hik-connect-for-teams).
2. **HCT OpenAPI** AK/SK from Hikvision support.
3. **Celcom Africa** account: an **API key** and **Partner ID** (dashboard → "GET API KEY & PARTNER ID"), an **approved Sender ID** (shortcode), and SMS credit.
4. **Node.js 22.18 or newer.**

## Setup

```bash
cd services/attendance-sms
cp .env.example .env        # then fill in HCT_* and CELCOM_* values
npm test                    # 32 tests, no install needed
```

`npm install` is only needed for `npm run typecheck` (TypeScript and `@types/node` dev dependencies).

### 1. Check the Celcom credentials

```bash
npm run cli -- sms:balance
npm run cli -- sms:test 0712345678 "Hello from the attendance service"
npm run cli -- sms:dlr <messageid from the previous command>
```

### 2. Check what HCT sends, without texting anyone

`SMS_DRY_RUN=true` (the default) logs the SMS instead of sending it. You can also replay a saved payload:

```bash
npm run cli -- simulate fixtures/webhook-checkin.json
npm run cli -- simulate fixtures/poll-checkout.json
```

To look up a person's phone number in HCT: `npm run cli -- person <personId>`.

### 3a. Run with polling (simplest: no public URL needed)

```bash
# .env: HCT_DELIVERY=poll
npm start
```

The poller subscribes automatically and pulls every 500 ms. Run **only one** poller per HCT account.

### 3b. Or run with a webhook (lowest latency)

Webhooks need a public **HTTPS** URL. In production, put the service behind a reverse proxy (Nginx, Caddy, a cloud load balancer). For testing, use a tunnel such as `cloudflared tunnel --url http://localhost:8080`.

```bash
# .env: HCT_DELIVERY=webhook, HCT_WEBHOOK_SECRET=<8-32 letters+digits>
npm start                                                 # must be running first (HCT verifies the URL with a GET)
npm run cli -- webhook:save https://your-host.example.com/hct
npm run cli -- subscribe
```

> ⚠️ After you configure a webhook, HCT may stop delivering to polling. Moving back from webhook to polling may need Hikvision support. See [Receiving events](../../docs/guides/receiving-events.md#two-delivery-modes-polling-vs-webhook).

### 4. Go live

Set `SMS_DRY_RUN=false`, restart, and watch:

```bash
npm run cli -- status        # inbox counts + last 20 events with outcome/reason
curl localhost:8080/healthz  # webhook mode
```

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
