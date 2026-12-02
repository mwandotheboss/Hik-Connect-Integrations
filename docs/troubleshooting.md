# Troubleshooting

Common problems when integrating with Hik-Connect for Teams (HCT), and how to fix them. Find your symptom, check the likely causes in order, and apply the fix.

If you get an `errorCode` that isn't listed here, look it up in [Error codes](reference/error-codes.md).

**Contents**

- [Tokens and API calls](#tokens-and-api-calls)
- [Events not arriving](#events-not-arriving)
- [Webhooks](#webhooks)
- [Attendance events](#attendance-events)
- [Attendance SMS service](#attendance-sms-service)
- [Celcom Africa SMS](#celcom-africa-sms)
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
| `PENDING sms_failed: …` | Temporary Celcom or network error | It retries automatically (30 s, 2 min, 5 min, 10 min) |
| `FAILED sms_failed: …` | Permanent Celcom error | See [Celcom Africa SMS](#celcom-africa-sms) below |
| Polling and nothing is happening | Not subscribed, or a webhook is configured | The poller subscribes on start. Run `npm run cli -- webhook:query`; if a webhook exists, switch to `HCT_DELIVERY=webhook` or delete it |

## Celcom Africa SMS

Test the gateway separately first: `npm run cli -- sms:balance`, then `npm run cli -- sms:test 07XXXXXXXX`.

| Code | Meaning | Fix |
|---|---|---|
| `200` | Accepted | Check delivery with `sms:dlr <messageid>` |
| `1001` | Invalid sender ID | `CELCOM_SHORTCODE` must be your **approved** sender ID, spelled exactly |
| `1002` | Network not allowed | The destination network isn't enabled on your account. Contact Celcom |
| `1003` | Invalid mobile number | Use a Kenyan number such as `0712345678` or `254712345678`. Check `DEFAULT_COUNTRY_CODE` |
| `1004` | Low bulk credits | Top up. The service retries meanwhile |
| `1005`, `1007` | System or gateway error | Temporary. The service retries |
| `1006` | Invalid credentials | Check `CELCOM_API_KEY` and `CELCOM_PARTNER_ID` (dashboard → "GET API KEY & PARTNER ID") |
| `1008` | No delivery report | Normal for some networks or very new messages. Try again later |
| `1009` | Unsupported data type | Plain text only. The service sends `pass_type: "plain"` |
| `1010` | Unsupported request type | Wrong endpoint or method. Check `CELCOM_BASE_URL` |
| `4090` | Internal error (Celcom says retry after 5 minutes) | Temporary. The service retries |
| `4091` | No partner ID | Set `CELCOM_PARTNER_ID` |
| `4092` | No API key | Set `CELCOM_API_KEY` |
| `4093` | Details not found | The API key and partner ID don't match an account |

**Sender ID tip:** attendance confirmations are transactional messages. When you apply for a sender ID, tell Celcom that, so it's set up for the right message type.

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
