# Use case: send an SMS when an employee checks in or out

> **Goal:** when someone authenticates at an HCT-managed attendance terminal (face, card, fingerprint or PIN), send an SMS such as *"Hi Jane, you checked IN at Head Office at 08:02."* Optionally also notify a supervisor or parent.

This page is the complete design: HCT setup, which events to subscribe to, how to tell check-in from check-out, where the phone number comes from, deduplication, the SMS step, reconciliation, and a reference implementation.

> ✅ **Runnable implementation:** [`services/attendance-sms`](../../services/attendance-sms/README.md) implements this design and sends through any SMS gateway (`SMS_PROVIDER`: Africa's Talking, Celcom Africa, Twilio, or generic HTTP). It uses webhook or polling intake, a SQLite inbox and dry-run mode, has no runtime dependencies, and ships with 39 tests.

---

## 1. How it works

```mermaid
flowchart LR
  T["Attendance terminal<br/>(face / card / fingerprint)"] -- "authentication event" --> HCT["Hik-Connect for Teams"]
  HCT -- "Webhook POST (recommended)<br/>or polling rawmsg queue" --> IN["Event intake<br/>(verify, store, ack fast)"]
  IN --> Q[("Event store / queue")]
  Q --> P["Processor<br/>• filter granted swipes<br/>• check-in vs check-out<br/>• dedupe & cool-down<br/>• resolve phone number"]
  P -- "phone missing" --> API["HCT OpenAPI<br/>persons/get"]
  P --> SMS["SMS provider<br/>(Africa's Talking, Twilio, ...)"]
  P --> LOG[("Notification log")]
  CRON["Daily reconciliation job"] -- "totaltimecard/list<br/>certificaterecords/search" --> API
```

1. Staff authenticate on a terminal. The device uploads an **access-control authentication message** (`Msg110xxx`) to HCT.
2. HCT delivers it to your backend by **webhook** (push) or through the **message queue** (polling).
3. Your processor keeps only *successful* authentications, works out **check-in vs check-out** from `intelliInfo.attendanceStatus`, finds the person's phone number, applies dedup and cool-down rules, and sends the SMS.
4. A nightly job compares what you sent with HCT's attendance report and search records, to catch anything missed.

---

## 2. Prerequisites in Hik-Connect for Teams

These steps are done in the HCT web client or by your installer, not through the API:

| # | Setup | Why it matters |
|---|---|---|
| 1 | Add the access-control or face-recognition terminals to HCT, online, in the right **area** | Events only flow from devices in the account |
| 2 | Add **persons** with a **phone number** (and department) | The SMS recipient. Can also be done through the API: `persons/add`, `persons/update` |
| 3 | Assign persons to an **access level** that includes the terminals | Pushes faces, cards and fingerprints to the devices. Without it, swipes are denied |
| 4 | Configure **attendance**: the terminal's attendance/check mode, or HCT attendance rules and timetables, so devices report *check-in / check-out* | This is what fills `attendanceStatus`. If it isn't configured, events arrive with `attendanceStatus: 0` (undefined). See [§4](#4-check-in-or-check-out) for fallbacks |
| 5 | Get OpenAPI AK/SK from Hikvision support | [Getting started](../02-getting-started.md) |

> 💡 **Verify step 4 early.** Swipe once at each terminal, then look at the raw event (or call `certificaterecords/search`) and check that `attendanceStatus` is 1 or 2. Everything downstream is simpler when the device decides the direction.

---

## 3. Which events to consume

Subscribe to the **authentication message types that mean "access granted"**:

| Message type | Meaning |
|---|---|
| `Msg110001` | Granted by card + fingerprint |
| `Msg110002` | Granted by card + fingerprint + PIN |
| `Msg110003` | Granted by card |
| `Msg110004` | Granted by card + PIN |
| `Msg110005` | Granted by fingerprint |
| `Msg110006` | Granted by fingerprint + PIN |
| `Msg110008` | Granted by face + fingerprint |
| `Msg110009` | Granted by face + PIN |
| `Msg110010` | Granted by face + card |
| `Msg110011` | Granted by face + PIN + fingerprint |
| `Msg110012` | Granted by face + card + fingerprint |
| `Msg110013` | Granted by face |
| `Msg110018` | Granted by combined authentication modes |
| `Msg110020` | Password authenticated |
| `Msg110022` | Granted by Bluetooth |
| `Msg110023` | Granted by QR code |
| `Msg110024` | Granted by keyfob |

Deliberately **left out**: `Msg110007` (duress alarm, which should go to security, not to an SMS greeting), `Msg110019` (temperature measured), and all `Msg1105xx` denial or timeout events. You could subscribe to denials separately, for example to alert a supervisor about repeated failures. Full list: [Message Type → Authentication Event](../reference/data-dictionary.md#authentication-event).

```json
POST /api/hccgw/rawmsg/v1/mq/subscribe
{
  "subscribeType": 1,
  "msgType": ["Msg110001","Msg110002","Msg110003","Msg110004","Msg110005","Msg110006",
              "Msg110008","Msg110009","Msg110010","Msg110011","Msg110012","Msg110013",
              "Msg110018","Msg110020","Msg110022","Msg110023","Msg110024"]
}
```

**Delivery mode:** use a **webhook** for near-real-time SMS if you can expose an HTTPS endpoint ([Webhooks](../guides/webhooks.md)). Otherwise poll `POST /api/hccgw/rawmsg/v1/mq/messages` every 500 ms ([Receiving events](../guides/receiving-events.md#polling-loop)). The processing logic below is identical for both.

### Fields you need

Path inside each event: `data.openDoorInfo.event` → `{ basicInfo, intelliInfo }`.

| Purpose | Field | Notes |
|---|---|---|
| Event type | `basicInfo.eventType` (e.g. `110013`) | Integer form of `MsgNNNNNN` |
| When | `basicInfo.occurTime` | ISO 8601 with offset. Show it in the site's local time |
| Where | `basicInfo.deviceName`, `basicInfo.areaName`, `basicInfo.elementName`, `basicInfo.deviceSerial`, `basicInfo.cardReaderId` | Use these to build "at Head Office" and for device-based direction rules |
| Live or backfilled | `basicInfo.currentEvent` | `1` (or absent) = live; `0` = uploaded after the device came back online |
| Dedup key | `basicInfo.deviceSerial` + `basicInfo.serialNo` | Device event serial number |
| Who | `intelliInfo.personId`, `firstName`, `lastName`, `groupId`, `fullPath` | `fullPath` = department path |
| Phone | `intelliInfo.phoneNum` | Often filled; may be empty, see [§5](#5-resolving-the-phone-number) |
| Success | `intelliInfo.authResult` | `1` = success. Re-check it even though you subscribed to granted types |
| Direction | `intelliInfo.attendanceStatus` | See below |

---

## 4. Check-in or check-out?

`intelliInfo.attendanceStatus` (also on search records as `RecordInfo.attendanceStatus`):

| Value | Meaning | Suggested SMS |
|---|---|---|
| `1` | On work (check-in) | "checked IN" |
| `2` | Off work (check-out) | "checked OUT" |
| `3` | Break starts | optional |
| `4` | Break ends | optional |
| `5` | Overtime starts | optional |
| `6` | Overtime ends | optional |
| `0` | Undefined (attendance status not configured on the device) | Use a fallback strategy |

**Fallback strategies when the value is `0`** (pick one and make it configurable):

1. **Device or reader mapping (recommended):** many sites have separate entry and exit terminals or readers. Keep a table `deviceSerial` (or `cardReaderId`) → `IN` / `OUT`. Search records also carry `direction` (1 = entrance, 2 = exit), which can help you build that table.
2. **First and last of the day:** the first successful swipe of a person's local working day is IN, and every later swipe is provisionally OUT. Send the OUT SMS only after a quiet period (for example 10 minutes without another swipe), so people moving around during the day aren't spammed. Simple, but less exact.
3. **Toggle:** alternate IN/OUT per person per day. This breaks when someone forgets to badge, so it's not recommended.

---

## 5. Resolving the phone number

Look for the number in this order:

1. `intelliInfo.phoneNum` from the event.
2. Your **local cache** of `personId → phone`, refreshed from HCT.
3. `POST /api/hccgw/person/v1/persons/get` with `{ "personId": "..." }` → `data.personInfo.phone`. Cache the result (for example for 24 hours) to stay under the 5 req/s limit.
4. Your own HR system or directory, if HCT isn't the source of truth for contact details.

Then:

- **Normalise to E.164** (for example `0712345678` → `+254712345678`) with a per-site default country code. A library such as `libphonenumber-js` handles this.
- **Respect opt-outs and consent.** Keep an allow-list or opt-out table. Employee location data is personal data under most data-protection laws, so get consent, minimise what you store, and set a retention period for the notification log.
- To notify someone *else* (a supervisor or a parent at a school), keep a separate `personId → [recipients]` mapping. Don't overload the person's own phone field.

---

## 6. Rules that prevent bad SMS

| Rule | Why | Suggested default |
|---|---|---|
| **Idempotency** on `deviceSerial:serialNo` (fallback `personId:occurTime:eventType`) | Webhook retries and polling redelivery cause duplicates | Unique index in the notification log |
| **Cool-down** per person + direction | People often present their face 2–3 times in a few seconds | 2 minutes |
| **Stale-event guard** | `currentEvent: 0` events can arrive hours late after an outage | Skip SMS if older than 15 minutes; still log it |
| **Success only** | `authResult` must be `1` | |
| **Quiet hours / weekends** (optional) | Avoid 3 am texts from night-shift readers | Per-site setting |
| **Per-person daily cap** | Guards against loops and misconfiguration | 10 SMS per person per day |
| **Failure handling** | SMS gateways fail | Retry with backoff; mark `FAILED` after N tries; never block event intake |

---

## 7. Message templates

Keep templates short (one 160-character GSM-7 segment is cheapest) and avoid sensitive detail:

```
IN : Hi {firstName}, you checked IN at {siteName} at {time:HH:mm} on {date:DD MMM}.
OUT: Hi {firstName}, you checked OUT of {siteName} at {time:HH:mm}. Have a good evening!
```

Use `areaName` or `deviceName` as `siteName`, or map `deviceSerial` to a friendly site name in config. Format the time in the **site's** time zone, taken from the `occurTime` offset or the area's configured zone.

---

## 8. Reference implementation (TypeScript / Node 18+)

This is a compact, provider-agnostic skeleton. It reuses `HctClient` from [Authentication](../guides/authentication.md#reference-client-typescript--node-18) and the webhook handler from [Webhooks](../guides/webhooks.md#reference-handler-nodejs--express). Swap the in-memory stores for your database.

```ts
// attendance-sms.ts
import { HctClient } from './hct-client';

// ---------- types (subset of the HCT payload) ----------
type AuthBasic = {
  eventType?: number | string; occurTime?: string; deviceSerial?: string; deviceName?: string;
  areaName?: string; elementName?: string; cardReaderId?: string; serialNo?: number; currentEvent?: number;
};
type Intelli = {
  personId?: string; firstName?: string; lastName?: string; phoneNum?: string;
  authResult?: number; attendanceStatus?: number; fullPath?: string;
};
type AttendanceEvent = { key: string; when: Date; basic: AuthBasic; person: Intelli };

// ---------- config ----------
const GRANTED = new Set([110001,110002,110003,110004,110005,110006,110008,110009,110010,110011,110012,110013,110018,110020,110022,110023,110024]);
const COOLDOWN_MS = 2 * 60_000;
const STALE_MS = 15 * 60_000;
const DEVICE_DIRECTION: Record<string, 'IN' | 'OUT'> = { /* 'FZ8954256': 'IN', 'FZ8954257': 'OUT' */ };
const DEFAULT_COUNTRY_CODE = '+254'; // set per deployment
const SITE_TZ = 'Africa/Nairobi';     // set per site

// ---------- pluggable SMS provider ----------
export interface SmsProvider { send(to: string, text: string): Promise<{ id: string }> }

// ---------- 1. normalise both delivery shapes into AttendanceEvent ----------
export function extractAttendanceEvents(payload: any): AttendanceEvent[] {
  // webhook: { batchId, list: [...] } | polling: { batchId, event: [...] } | a single event
  const items: any[] = payload?.list ?? payload?.event ?? (Array.isArray(payload) ? payload : [payload]);
  const out: AttendanceEvent[] = [];
  for (const it of items) {
    if (it?.type && it.type !== 'event') continue;              // skip alarms in webhook batches
    const ev = it?.data?.openDoorInfo?.event;
    if (!ev?.basicInfo || !ev?.intelliInfo) continue;            // not an access-control auth event
    const basic: AuthBasic = ev.basicInfo, person: Intelli = ev.intelliInfo;
    const key = basic.deviceSerial && basic.serialNo != null
      ? `${basic.deviceSerial}:${basic.serialNo}`
      : `${person.personId}:${basic.occurTime}:${basic.eventType}`;
    out.push({ key, when: parseTime(basic.occurTime), basic, person });
  }
  return out;
}

function parseTime(s?: string): Date {
  if (!s) return new Date();
  const iso = /T/.test(s) ? s : s.replace(' ', 'T'); // "yyyy-MM-dd HH:mm:ss" fallback (local time)
  const d = new Date(iso);
  return isNaN(+d) ? new Date() : d;
}

// ---------- 2. decide direction ----------
function direction(e: AttendanceEvent, firstSwipeToday: boolean): 'IN' | 'OUT' | null {
  switch (Number(e.person.attendanceStatus ?? 0)) {
    case 1: return 'IN';
    case 2: return 'OUT';
    case 3: case 4: case 5: case 6: return null;             // breaks/overtime: no SMS by default
  }
  const byDevice = DEVICE_DIRECTION[e.basic.deviceSerial ?? ''];
  if (byDevice) return byDevice;
  return firstSwipeToday ? 'IN' : 'OUT';                      // fallback strategy 2 (see §4)
}

// ---------- 3. the processor ----------
export class AttendanceSmsProcessor {
  private sent = new Map<string, number>();          // replace with DB: notification log keyed by event key
  private lastByPersonDir = new Map<string, number>(); // cool-down
  private phoneCache = new Map<string, { phone: string; at: number }>();
  private seenToday = new Map<string, string>();     // personId -> yyyy-mm-dd of first swipe

  constructor(private hct: HctClient, private sms: SmsProvider) {}

  async handle(e: AttendanceEvent) {
    if (this.sent.has(e.key)) return;                                  // idempotent
    if (Number(e.person.authResult ?? 1) !== 1) return;
    if (!GRANTED.has(Number(e.basic.eventType))) return;
    if (e.basic.currentEvent === 0 && Date.now() - +e.when > STALE_MS) return this.log(e, 'SKIPPED_STALE');

    const day = e.when.toLocaleDateString('en-CA', { timeZone: SITE_TZ });
    const pid = e.person.personId ?? 'unknown';
    const first = this.seenToday.get(pid) !== day;
    if (first) this.seenToday.set(pid, day);

    const dir = direction(e, first);
    if (!dir) return this.log(e, 'SKIPPED_STATUS');

    const cdKey = `${pid}:${dir}`;
    if (Date.now() - (this.lastByPersonDir.get(cdKey) ?? 0) < COOLDOWN_MS) return this.log(e, 'SKIPPED_COOLDOWN');

    const phone = await this.resolvePhone(e);
    if (!phone) return this.log(e, 'SKIPPED_NO_PHONE');

    const time = e.when.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: SITE_TZ });
    const site = e.basic.areaName || e.basic.deviceName || 'work';
    const name = e.person.firstName || 'there';
    const text = dir === 'IN'
      ? `Hi ${name}, you checked IN at ${site} at ${time}.`
      : `Hi ${name}, you checked OUT of ${site} at ${time}.`;

    this.lastByPersonDir.set(cdKey, Date.now());
    this.sent.set(e.key, Date.now());
    try {
      const r = await this.sms.send(phone, text);
      this.log(e, 'SENT', r.id);
    } catch (err) {
      this.sent.delete(e.key);                                         // allow a retry
      this.log(e, 'FAILED', String(err));
      throw err;
    }
  }

  private async resolvePhone(e: AttendanceEvent): Promise<string | null> {
    let raw = e.person.phoneNum?.trim();
    const pid = e.person.personId;
    if (!raw && pid) {
      const c = this.phoneCache.get(pid);
      if (c && Date.now() - c.at < 24 * 3600_000) raw = c.phone;
      else {
        const d = await this.hct.call<{ personInfo?: { phone?: string } }>('/api/hccgw/person/v1/persons/get', { personId: pid });
        raw = d?.personInfo?.phone?.trim();
        if (raw) this.phoneCache.set(pid, { phone: raw, at: Date.now() });
      }
    }
    return raw ? toE164(raw) : null;
  }

  private log(e: AttendanceEvent, status: string, detail?: string) {
    console.log(JSON.stringify({ status, key: e.key, personId: e.person.personId, at: e.when.toISOString(), detail }));
  }
}

function toE164(p: string): string {
  const digits = p.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('0')) return DEFAULT_COUNTRY_CODE + digits.slice(1);
  return '+' + digits;
}
```

Wiring it up:

```ts
// main.ts
import express from 'express';
import { HctClient } from './hct-client';
import { AttendanceSmsProcessor, extractAttendanceEvents, SmsProvider } from './attendance-sms';

const hct = new HctClient({ baseUrl: process.env.HCT_BASE_URL!, appKey: process.env.HCT_APP_KEY!, secretKey: process.env.HCT_SECRET_KEY! });

// Example provider: replace with your gateway's SDK or HTTP API (Africa's Talking, Twilio, Infobip, Vonage, ...).
const sms: SmsProvider = {
  async send(to, text) {
    console.log('SMS ->', to, text);
    return { id: 'dry-run' };
  },
};
const processor = new AttendanceSmsProcessor(hct, sms);

// Option A: webhook (see guides/webhooks.md for signature verification)
const app = express();
app.use(express.json());
app.post('/hct', async (req, res) => {
  /* verifySignature(req) ... */
  res.sendStatus(200);                                        // ack within 5 s
  for (const ev of extractAttendanceEvents(req.body)) processor.handle(ev).catch(console.error);
});
app.listen(8080);

// Option B: polling (see guides/receiving-events.md) - run instead of the webhook
// await runMessagePoller(hct, GRANTED_MSG_TYPES, async raw => {
//   for (const ev of extractAttendanceEvents(raw)) await processor.handle(ev);
// });
```

> **Production notes:** put the notification log, cool-down and phone cache in a database (Postgres or Redis). Decouple intake from sending with a queue, so a slow SMS gateway never delays the webhook acknowledgement. Run one poller per account. Keep the dry-run provider for staging.

---

## 9. Reconciliation and reporting

Real-time events can be missed (outages over 3 days, a misconfigured subscription, SMS gateway failures). Run a daily job:

1. **Search swipes** for yesterday with `POST /api/hccgw/acs/v1/event/certificaterecords/search`:

   ```json
   {
     "pageIndex": 1, "pageSize": 200,
     "searchCriteria": {
       "beginTime": "2026-12-01T00:00:00+03:00",
       "endTime":   "2026-12-01T23:59:59+03:00",
       "swipeAuthResult": 1,
       "searchType": 0
     }
   }
   ```

   Each [`RecordInfo`](../reference/objects.md#recordinfo-a3134) carries `attendanceStatus`, `direction`, `occurTime`, `deviceName` and `personInfo.baseInfo` (name, `personCode`, `phoneNum`). Compare these with your notification log, and decide whether to send late messages or only report the gaps. Some searches are limited to a 1-day range (`OPEN000027`).

2. **Pull the official attendance result** with `POST /api/hccgw/attendance/v1/report/totaltimecard/list` ([Attendance guide](../guides/attendance.md)). It gives per person per day: required vs actual clock-in and clock-out, `attendanceStatus` (1 normal, 2 late, 3 early leave, 4 late and early leave, 5 absent, 6 leave), and work, late and overtime durations. Use it for a daily summary SMS ("You were 12 min late today"), payroll exports, or absence alerts to supervisors.

---

## 10. Test plan

| # | Scenario | Expected |
|---|---|---|
| 1 | Face check-in on an IN terminal (status 1) | One "checked IN" SMS within seconds |
| 2 | Same person presents their face 3× in 10 s | Still one SMS (cool-down) |
| 3 | Check-out (status 2) | One "checked OUT" SMS |
| 4 | Unknown face or denied card | No SMS (not subscribed, and `authResult` ≠ 1) |
| 5 | Person with no phone in the event | Phone looked up with `persons/get`; SMS sent or logged `SKIPPED_NO_PHONE` |
| 6 | Webhook delivers the same batch twice | One SMS (idempotency) |
| 7 | Terminal offline 1 h, then reconnects | Backfilled events (`currentEvent: 0`) logged, not texted (stale guard) |
| 8 | SMS provider returns an error | Retried; marked `FAILED` after N tries; intake unaffected |
| 9 | Device without attendance config (status 0) | Fallback direction strategy applied |
| 10 | Token expires mid-run | Client refreshes the token and retries transparently |

---

## 11. Going further

- **Supervisor digest:** at 10:00, text supervisors a list of their team members with no check-in, using `totaltimecard/list` or your log.
- **Late alerts:** compare the check-in time with the person's timetable (`checkInTime` from the attendance report) and text if they are more than N minutes late.
- **Multi-tenant:** keep one HCT account per customer, each with its own AK/SK, token, webhook and SMS sender ID.
- **Other channels:** the same processor can send WhatsApp, email or push notifications by swapping `SmsProvider`.
