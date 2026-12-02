# Troubleshooting

Common problems when integrating with Hik-Connect for Teams (HCT), and how to fix them. Find your symptom, check the likely causes in order, and apply the fix.

If you get an `errorCode` that isn't listed here, look it up in [Error codes](reference/error-codes.md).

**Contents**

- [Tokens and API calls](#tokens-and-api-calls)
- [Events not arriving](#events-not-arriving)
- [Webhooks](#webhooks)
- [Attendance events](#attendance-events)
- [Attendance SMS service](#attendance-sms-service)
- [SMS gateway](#sms-gateway)
- [Node.js and tooling](#nodejs-and-tooling)
- [Still stuck?](#still-stuck)

## Tokens and API calls

| Symptom | Likely cause | Fix |
|---|---|---|
| `token/get` returns a non-zero `errorCode`, or a message like `SECRET_KEY_NOT_EQUALS{OPEN300002}` | Wrong AK or SK, extra spaces or quotes copied with it, or OpenAPI not enabled on the account | Copy the AK/SK again with no spaces or quotes. Confirm with Hikvision support that OpenAPI is enabled for this exact HCT account |
| `token/get` times out, or returns HTML instead of JSON | Wrong regional server address in `HCT_BASE_URL` | Use the address of the HCT portal you log in to (see [Getting started → Step 1](02-getting-started.md#step-1-get-an-hct-account-and-find-your-region)). Africa and the Middle East aren't in the vendor table, so confirm the address with support |
| Calls fail with `OPEN000006` (token expired) or `OPEN000007` (token exception) | Token expired, a second process got a new token, or the request was sent to the wrong host | Get a new token. Send every later request to the `areaDomain` from the token response, **not** to `HCT_BASE_URL` |
| Random failures under load | Over the **5 requests/second** limit | Throttle on the client side (≥ 200 ms between calls) and retry with backoff. See [Authentication](guides/authentication.md) |
| HTTP 200 but nothing happened | `errorCode` wasn't `"0"` | Always check `errorCode`. Failures often come back as HTTP 200 |
| `OPEN000027` | Search time range too long | Most search APIs accept at most 1 day per call. Split the range |
| `OPEN000025` | Page size out of range | Use `pageSize` between 1 and 200 (some APIs allow 500) |
| `CCF000005` or `VMS000005` (no permission) | The account that owns the AK/SK can't see that resource or feature | Check the account's role and service package in HCT |

## Events not arriving

Work through these in order:

1. **Is the device online?** Check it in HCT, or run `npm run cli -- devices` in [`services/attendance-sms`](../services/attendance-sms/README.md).
2. **Does the swipe show up in HCT itself?** Check the event or access record in the HCT web client. If HCT doesn't see it, the problem is on the device or site side, not in your code.
3. **Did you subscribe?** Nothing is queued until you call `/rawmsg/v1/mq/subscribe` (messages) or `/alarm/v1/mq/subscribe` (alarms). Subscribing is per account and per message type.
4. **Is the subscription still active?** A subscription is cancelled automatically if nothing pulls it for **2 days**. Subscribe again.
5. **Alarm or message?** Card swipes and face check-ins are **messages** (`Msg110xxx`), not alarms. Alarms only exist when an alarm rule matches. See [Receiving events](guides/receiving-events.md#two-queues-alarms-vs-messages).
6. **Webhook configured?** Once a webhook is saved, polling may return nothing. Run `webhook:query`, then either use the webhook or delete it. See the next section.
7. **Two consumers?** If two pollers share one account, each gets only some of the events. Run one consumer per account.

## Webhooks

| Symptom | Likely cause | Fix |
|---|---|---|
| `webhook/v1/config/save` fails | The URL isn't **HTTPS**, isn't reachable from the internet, or your service wasn't running when HCT called it | Start the service first. HCT verifies the URL immediately with a `GET` request. Test from another network: `curl -i https://your-host/hct` |
| Verification fails although the URL works | Wrong `X-Hook-Signature` in the GET response, or a secret mismatch | The secret in your service must equal the `signSecret` you saved. If you left `signSecret` empty, HCT uses your **SK** |
| Service logs `webhook rejected: bad signature or timestamp` | Secret mismatch, or the server clock is off | Fix the secret. Sync the server clock with NTP |
| Webhook stops after a while | Your endpoint took longer than **5 s** or returned errors, and HCT exhausted its retries | Store the event and return 200 immediately, then process in the background. That's what the attendance service does |
| Moved back to polling and get nothing | Webhook still configured | Delete it (`webhook/v1/config/delete`). If polling still returns nothing, ask Hikvision support |

Full details: [Webhooks](guides/webhooks.md).

## Attendance events

| Symptom | Likely cause | Fix |
|---|---|---|
| `attendanceStatus` is always `0` | The terminal's attendance or check mode isn't set, or there are no HCT attendance rules | Configure attendance on the terminal or in HCT (see [Use case §2](use-cases/attendance-sms-notifications.md#2-prerequisites-in-hik-connect-for-teams)). Or use `DEVICE_DIRECTIONS` / `FALLBACK_DIRECTION` |
| Swipes are **denied** | The person isn't in an access level that includes the terminal, or their face/card wasn't pushed to the device | Assign the access level and wait for it to sync. Denied swipes (`Msg1105xx`) never trigger an SMS |
| Events arrive hours late, all at once | The device was offline and uploaded its backlog (`currentEvent: 0`) | Expected. The attendance service skips these as `stale_offline_event` |
| `phoneNum` is empty in the event | Phone number not set on the person in HCT | Add the phone in HCT. The service also looks it up with `persons/get` |

## Attendance SMS service

Run `npm run cli -- status` to see what happened to each event. The reason codes are explained in the [service README](../services/attendance-sms/README.md#event-outcomes-npm-run-cli----status).

| Symptom | Likely cause | Fix |
|---|---|---|
| `Missing configuration: HCT_BASE_URL…` | No `.env` file, or empty values | Copy `.env.example` to `.env` **in `services/attendance-sms/`** and fill it in |
| Logs show the SMS, but no SMS arrives | `SMS_DRY_RUN=true` (the default) | Set `SMS_DRY_RUN=false` and restart |
| Many `SKIPPED no_direction` / `not_first_swipe_of_day` | Terminals send `attendanceStatus: 0` | Map entry and exit terminals with `DEVICE_DIRECTIONS` (get serials with `npm run cli -- devices`) |
| `SKIPPED no_phone` | No phone in the event or in HCT | Add the person's phone in HCT. Check with `npm run cli -- person <personId>` |
| `SKIPPED cooldown` | Same person, same direction, within `COOLDOWN_SECONDS` | Expected for double swipes. Lower the value if needed |
| `PENDING sms_failed: …` | Temporary gateway or network error, or low credit | It retries automatically (30 s, 2 min, 5 min, 10 min) |
| `FAILED sms_failed: …` | Permanent gateway error | See [SMS gateway](#sms-gateway) below |
| Polling and nothing is happening | Not subscribed, or a webhook is configured | The poller subscribes on start. Run `npm run cli -- webhook:query`; if a webhook exists, switch to `HCT_DELIVERY=webhook` or delete it |

## SMS gateway

Test the gateway on its own first: `npm run cli -- sms:test 07XXXXXXXX`. The error shows the gateway's own code.

| Symptom | Likely cause | Fix |
|---|---|---|
| `Set SMS_PROVIDER in .env` | No gateway chosen, and `SMS_DRY_RUN=false` | Set `SMS_PROVIDER` to `africastalking`, `celcom`, `http` or `twilio`, and fill in that block of `.env` |
| `Missing configuration for SMS_PROVIDER=…` | That gateway's variables are empty | Fill in the variables named in the error |
| Invalid credentials, HTTP 401 or 403 | Wrong API key, username or token, or a sandbox key used against the live API | Copy the credentials again from the gateway's dashboard. Check the base URL (sandbox vs live) |
| Invalid sender ID | Sender ID not approved, or spelled differently | Use your **approved** sender ID exactly, or leave it empty to use the account default (where allowed) |
| Invalid phone number | Wrong country code, or a local number the gateway can't route | Check `DEFAULT_COUNTRY_CODE` (254 for Kenya). The service sends `2547…`; adapters that need `+2547…` add the `+` |
| Low or insufficient credit | Account balance used up | Top up. Messages wait as `PENDING` and go out on retry (until `MAX_SMS_DELAY_MINUTES`) |
| Accepted, but the SMS never arrives | Network filtering, DND/opt-out lists, or a sender ID not allowed on that network | Check the delivery report (`npm run cli -- sms:dlr <messageId>` where supported, or the gateway's dashboard) |

**Sender ID tip:** attendance confirmations are transactional messages. When you apply for a sender ID, say so, so it's set up for the right message type.

<details>
<summary><b>Africa's Talking status codes</b></summary>

| Code | Meaning | Retried? |
|---|---|---|
| `100`, `101`, `102` | Processed, sent, queued | Accepted |
| `401` | Risk hold | No |
| `402` | Invalid sender ID | No |
| `403` | Invalid phone number | No |
| `404` | Unsupported number type | No |
| `405` | Insufficient balance | Yes, after you top up |
| `406` | User in blacklist (opted out) | No |
| `407` | Could not route | No |
| `500`, `501` | Internal or gateway error | Yes |
| `502` | Rejected by gateway | No |

</details>

<details>
<summary><b>Celcom Africa response codes</b></summary>

| Code | Meaning | Retried? |
|---|---|---|
| `200` | Accepted | – |
| `1001` | Invalid sender ID | No |
| `1002` | Network not allowed | No |
| `1003` | Invalid mobile number | No |
| `1004` | Low bulk credits | Yes, after you top up |
| `1005`, `1007` | System error | Yes |
| `1006` | Invalid credentials | No |
| `1008` | No delivery report | – (delivery reports only) |
| `1009` | Unsupported data type | No |
| `1010` | Unsupported request type | No |
| `4090` | Internal error, retry after 5 minutes | Yes |
| `4091` | No partner ID set | No |
| `4092` | No API key provided | No |
| `4093` | Details not found | No |

</details>

<details>
<summary><b>Twilio errors</b></summary>

Twilio returns a numeric `code` with each error (for example `21211` invalid "To" number, `21608` unverified number on a trial account, `21612` the "To" number can't be reached from this sender). Look it up in Twilio's error dictionary. HTTP 429 and 5xx are retried; other errors aren't.

</details>

<details>
<summary><b>Generic <code>http</code> adapter</b></summary>

Any 2xx response counts as accepted. HTTP 429 and 5xx are retried; other statuses fail with `HTTP<status>` and the start of the response body. Check your relay's logs.

</details>

## Node.js and tooling

| Symptom | Fix |
|---|---|
| `SyntaxError` on TypeScript syntax, or `Unknown file extension ".ts"` | Node is too old. Install **Node.js 22.18 or newer** (`node -v`) |
| `ExperimentalWarning: SQLite is an experimental feature` | Harmless. `node:sqlite` is built into Node |
| VS Code: `Cannot find type definition file for 'node'` | Run `npm install` in `services/attendance-sms`, then **Ctrl+Shift+P → TypeScript: Restart TS Server** |
| `cp` isn't recognised (Windows) | In PowerShell use `Copy-Item .env.example .env` |
| `ENOSPC` during `npm install` | The disk is full. Free some space and run it again |

## Still stuck?

- Search the [API reference](reference/api/README.md) for the endpoint you're calling and compare your request with the example.
- Open an [issue](https://github.com/mwandotheboss/Hik-Connect-Integrations/issues) with the endpoint, the `errorCode`, and a request/response with **all secrets, tokens and personal data removed**.
- For account, licence or device problems, contact Hikvision technical support or your distributor. This project isn't affiliated with Hikvision.
