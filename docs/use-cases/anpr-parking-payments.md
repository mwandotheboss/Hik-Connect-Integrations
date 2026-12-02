# Use case: ANPR paid parking (entry, exit, fees, pay, then whitelist for exit)

> **Goal:** a car park with ANPR cameras at the entry and exit gates. When a car **enters**, its plate and time are recorded. When the driver is ready to leave, the system **calculates the fee** from the parking rules. After the driver **pays**, they get an SMS with a receipt and an **exit token**, and their plate is **whitelisted** on the exit camera so the barrier opens by itself.

This page is the complete design: HCT setup, how entries and exits are detected, the fee rules, payment, whitelisting, the exit, cleanup, edge cases, and reference code.

> 🧩 **Status:** design. There's no runnable service yet; [`services/attendance-sms`](../../services/attendance-sms/README.md) shows the structure one would follow (HCT client, SQLite store, SMS provider, CLI).

---

## 1. How it works

```mermaid
sequenceDiagram
  autonumber
  participant Car as Driver / car
  participant EN as Entry ANPR camera
  participant EX as Exit ANPR camera
  participant HCT as Hik-Connect for Teams
  participant SVC as Parking service
  participant PAY as Payment (e.g. M-Pesa)
  participant SMS as SMS gateway

  Car->>EN: arrives
  EN-->>HCT: passing record (plate, time)
  SVC->>HCT: poll passing records every 3-5 s
  SVC->>SVC: open session (plate, entry time)
  Note over Car,SVC: ...parks...
  Car->>PAY: pays for plate KDA 123X (paybill, STK push, pay station)
  PAY-->>SVC: payment confirmed
  SVC->>SVC: fee = tariff(entry → now), mark PAID until now + 15 min
  SVC->>HCT: licensePlate/add to "Paid exit" allow-list (valid 15 min)
  HCT-->>EX: plate delivered to camera
  SVC->>SMS: receipt + exit token
  Car->>EX: drives to exit
  EX->>EX: plate on allow-list → barrier opens
  EX-->>HCT: passing record + allow-list alarm 10501
  SVC->>SVC: close session
  SVC->>HCT: remove plate from allow-list
```

1. **Entry:** the entry camera reads the plate. The service sees the passing record and opens a **parking session**.
2. **Fee:** at any time, the fee is `tariff(entry time → now)`, using the [rules in §5](#5-parking-rules-and-fee-calculation).
3. **Payment:** the driver pays by plate number. The service confirms the amount covers the fee and marks the session **PAID** for a short exit window (for example 15 minutes).
4. **Whitelist and token:** the plate is added to a **"Paid exit" allow-list** linked to the exit cameras, valid only for that window. The driver gets an SMS with the receipt and a one-time **exit token**, which is the fallback if the camera misreads the plate.
5. **Exit:** the exit camera recognises the plate on its allow-list and opens the barrier **locally**, even if the internet is slow. The service sees the exit, closes the session and removes the plate from the list.

---

## 2. Prerequisites in Hik-Connect for Teams

Done in the HCT web portal or by your installer:

| # | Setup | Why it matters |
|---|---|---|
| 1 | Add the ANPR cameras, open each camera's details and **enable ANPR** | Subscribes the camera to the ANPR service. Without it, the list APIs fail |
| 2 | Wire each barrier to its camera's relay output | So the camera, and `barrierGate/control`, can open it |
| 3 | In **ANPR → List Management**, create an allow-list called e.g. **"Paid exit"** and link it to the **exit cameras only**, with barrier control set to **open** (`barrierGateOper: 1`) | This is the whitelist the service fills after payment |
| 4 | Optional: an allow-list **"Subscribers"** (monthly holders, staff) linked to entry **and** exit cameras, and a **block-list** for banned vehicles | Subscribers never pay per visit. Blocked plates never get in |
| 5 | Decide how the **entry** barrier opens for visitors: open for every vehicle not on the block-list (if your camera or site supports it), or have the service open it with `barrierGate/control` after each read | Visitors aren't on any allow-list when they arrive |
| 6 | OpenAPI AK/SK from Hikvision support | [Getting started](../02-getting-started.md) |

Then find the IDs the service needs:

```json
POST /api/hccgw/bi/v1/anpr/nameList/list
{}
```

The response lists each list's `id`, `type` (1 = allow-list) and linked `cameraList` (`cameraId`, `barrierGateOper`). Write down the **"Paid exit" list ID** and which `cameraId` is entry and which is exit.

> 💡 **Test the whitelist path first.** Add your own plate to "Paid exit" by hand, check `nameList/detail` until its `status` is `2` (delivered), and drive through the exit. If the barrier doesn't open on its own, fix that before writing any code.

---

## 3. Detecting entries and exits

HCT has **no push event for every passing vehicle**. Alarms only fire on list hits: `10500` (block-list) and `10501` (allow-list). To see every entry and exit, **poll passing-vehicle records**:

```json
POST /api/hccgw/bi/v1/anpr/passing/record/search
{
  "allCamera": false,
  "cameraIdList": ["<entry camera id>", "<exit camera id>"],
  "timeType": 0,
  "startTime": "2026-12-02T08:00:00+03:00",
  "endTime":   "2026-12-02T08:05:00+03:00",
  "pageSize": 100
}
```

- Poll **every 3–5 seconds**, the vendor's recommended interval.
- Use a **sliding window** that overlaps the last poll by a minute or two (records can arrive late), and page with `searchAfter` / `nextSearchAfter`.
- **Deduplicate by record `id`**, so the overlap never opens two sessions.
- Decide entry or exit from **which camera** read the plate (`cameraId`), using your own `cameraId → ENTRY | EXIT` map. The record's `direction` (1 forward, 0 reverse) helps on cameras that watch both ways.
- Use `dateTimeUTC` (or `dateTime` with its offset) as the event time, **not** the time you received it. After an outage, records arrive late but keep the right time.

Fields used from each record: `id`, `cameraId`, `cameraName`, `licensePlate`, `dateTime`/`dateTimeUTC`, `direction`, `nameListId`/`nameListName` (was it on a list?), `carUrl`/`licensePlateUrl` (pictures for disputes).

> ⚠️ **Vendor guide inconsistency:** in guide V2.15.500, the *response parameter table* for this API describes device-offline fields, and the response example uses placeholder values. The field names above come from the example. Check them against a real response from your account before relying on them.

Allow-list alarms (`10501`, with `anprInfo.licensePlate`, `vehicleListType` and pictures) are a useful **second signal** that a whitelisted car passed. Subscribe through the alarm queue or a webhook ([Receiving events](../guides/receiving-events.md)). Don't depend on them alone, because visitors who haven't paid never trigger them.

---

## 4. Parking sessions

One row per visit:

| Field | Meaning |
|---|---|
| `id` | Session ID |
| `plate` | Normalised plate (§8) |
| `entryAt`, `entryRecordId`, `entryCameraId` | From the entry passing record |
| `status` | `OPEN` → `PAID` → `CLOSED`, or `EXITED_UNPAID`, `MISSING_EXIT`, `SUBSCRIBER` |
| `amountDue`, `amountPaid` | In the smallest unit you charge (e.g. whole KES) |
| `paidAt`, `paidUntil` | Payment time, and the end of the exit window |
| `phone` | From the payment, for the receipt SMS |
| `tokenHash`, `tokenUsedAt` | One-time exit token (store a hash, not the token) |
| `whitelistPlateId` | ID of the plate entry in the "Paid exit" list, needed to remove it |
| `exitAt`, `exitRecordId` | From the exit passing record |

Rules:

- **One open session per plate.** If a plate enters again while it still has an `OPEN` session (its last exit was missed), close the old one as `MISSING_EXIT` for review and open a new one.
- **Subscribers:** if the entry record shows the plate on the "Subscribers" list (`nameListId`), mark the session `SUBSCRIBER` and never charge it.

---

## 5. Parking rules and fee calculation

Keep the rules in configuration, not in code. A common shape:

| Rule | Example | Meaning |
|---|---|---|
| `graceMinutes` | 15 | Stays up to this long are free (drop-offs, turning around) |
| `bands` | ≤ 60 min: 100 · ≤ 180 min: 200 | Price for stays up to each length (cumulative, not added together) |
| `extraPerHour` | 50 | After the last band, each **started** hour costs this |
| `dailyMax` | 1,000 | Most you pay for any 24-hour block |
| `exitWindowMinutes` | 15 | Time allowed between paying and leaving |
| `lostEntryFee` | 1,000 | Charged when there's no entry record for the plate (§8) |

Worked examples with the values above (KES):

| Stay | Calculation | Fee |
|---|---|---|
| 10 min | Within the 15-minute grace | **0** |
| 45 min | First band (≤ 60) | **100** |
| 2 h 10 min | Second band (≤ 180) | **200** |
| 4 h 30 min | 200 + 2 started extra hours × 50 | **300** |
| 30 h | 1 full day (1,000) + 6 h (200 + 3 × 50 = 350) | **1,350** |

```ts
export interface Tariff {
  graceMinutes: number;
  bands: { upToMinutes: number; fee: number }[]; // ascending
  extraPerHour: number;
  dailyMax: number;
}

function feeWithinDay(minutes: number, t: Tariff): number {
  if (minutes <= 0) return 0;
  for (const b of t.bands) if (minutes <= b.upToMinutes) return Math.min(b.fee, t.dailyMax);
  const last = t.bands[t.bands.length - 1];
  const extraHours = Math.ceil((minutes - last.upToMinutes) / 60);
  return Math.min(last.fee + extraHours * t.extraPerHour, t.dailyMax);
}

/** Fee for a stay from entryMs to untilMs. */
export function parkingFee(entryMs: number, untilMs: number, t: Tariff): number {
  const minutes = Math.ceil((untilMs - entryMs) / 60_000);
  if (minutes <= t.graceMinutes) return 0;
  const days = Math.floor(minutes / 1440);
  return days * t.dailyMax + feeWithinDay(minutes - days * 1440, t);
}
```

Other rules sites often add, each a small change to `parkingFee`: night rates (split the stay at fixed times of day), weekend prices, validated parking (a shop gives a discount code), and different prices per vehicle type (the record's `vehileModel`, spelled that way in the API).

---

## 6. Payment

The service only needs to know: **which plate**, **how much**, **who paid** (a phone number for the receipt), and a **unique payment reference**. Any provider works. In Kenya, the usual options are M-Pesa:

| Flow | How the driver pays | How the service learns about it |
|---|---|---|
| **Paybill, account = plate** | Driver pays to your Paybill with the plate (e.g. `KDA123X`) as the account number | M-Pesa C2B confirmation callback with amount, phone, account and transaction ID |
| **STK push** | Driver enters their plate and phone on a web page, QR code or pay station, then approves the prompt on their phone | M-Pesa STK callback for your request |
| **Cash or card at a booth** | Attendant takes payment | Attendant app calls your service |

Before paying, show the driver the amount due: on a web page (`GET /fee?plate=KDA123X`), by USSD, on the pay station, or in an SMS when they ask.

When a payment arrives:

1. **Deduplicate** on the provider's transaction ID (a unique index). Callbacks are retried.
2. **Find the plate's `OPEN` session.** Normalise the account text the same way as plates (§8). If there's no session, keep the payment as **unmatched** for an attendant, and never lose money silently.
3. **Recalculate the fee now:** `due = parkingFee(entryAt, now) − amountPaid`.
4. If `amount ≥ due`: mark the session `PAID`, set `paidUntil = now + exitWindowMinutes`, and continue with §7. Record any overpayment.
5. If `amount < due`: add it to `amountPaid` and text the driver the balance.

> 🔐 **Treat payment callbacks as untrusted.** Use a secret callback path and HTTPS, and confirm the transaction with the provider's status API before whitelisting a plate. Otherwise anyone who can reach your callback URL can open your barrier.

---

## 7. After payment: whitelist, token and SMS

### 7.1 Whitelist the plate for the exit window

```json
POST /api/hccgw/bi/v1/licensePlate/add
{
  "nameListId": "<Paid exit list id>",
  "licensePlateList": [
    {
      "licensePlate": "KDA123X",
      "personName": "Visitor 8F2K",
      "personPhone": "254712345678",
      "startValidTime": "2026-12-02T14:20:00+03:00",
      "endValidTime":   "2026-12-02T14:35:00+03:00"
    }
  ]
}
```

- **Validity = the exit window.** Even if your cleanup fails, the plate stops opening the barrier at `endValidTime`.
- **Delivery is asynchronous.** The plate has to reach the camera before the car does. Check `POST /api/hccgw/bi/v1/nameList/detail` for the plate's `status`: `2` = delivered, `3` = failed (with `failedList[].reason`). On failure, call `anpr/v1/licensePlate/apply/manual` for that camera, and rely on the API fallback in §8.
- **The add API doesn't return the plate's ID.** Find it in `nameList/detail` (page through, max 100 per page) and save it as `whitelistPlateId`. You need it to remove the plate.
- Lists hold at most **10,000 plates**, which is another reason to remove plates promptly.
- `personPhone` accepts digits only.

### 7.2 Exit token and receipt SMS

Generate a random 6-digit **exit token**, store only its hash, and text the receipt:

```text
Paid KES 200 for KDA 123X (2h 10m). Exit token 482913, valid until 14:35. Thank you for parking with us.
```

The token is the fallback when the plate isn't read or is misread at the exit: the attendant (or a keypad or web page) enters it, and the service checks it and opens the barrier with `barrierGate/control`. It's single-use and expires with the exit window.

Any SMS gateway works. The adapters in [`services/attendance-sms/src/sms/`](../../services/attendance-sms/src/sms/index.ts) (Africa's Talking, Celcom Africa, Twilio, generic HTTP) can be reused as-is.

---

## 8. Exit, and when things go wrong

### Normal exit

The exit camera reads a plate on "Paid exit" and opens the barrier itself. When the service sees the exit passing record (or the `10501` alarm):

1. Set the session's `exitAt` and `exitRecordId`, and status `CLOSED`.
2. Remove the plate from the list:

   ```json
   POST /api/hccgw/anpr/v1/remove/scrip/licensePlate
   { "idList": [ { "id": "<whitelistPlateId>", "nameListId": "<Paid exit list id>" } ] }
   ```

### Edge cases

| Situation | What to do |
|---|---|
| **Paid, at the exit, but the plate wasn't delivered to the camera yet** | When the service sees the exit read of a `PAID` plate within `paidUntil`, open the barrier with `POST /api/hccgw/bi/v1/anpr/barrierGate/control` `{ "cameraId": "<exit camera>", "controlMode": 1 }` |
| **Paid while already at the barrier** | Same API fallback: open right after the payment is confirmed if the plate's latest read is at an exit camera in the last few minutes |
| **Left after the exit window** | The whitelist has expired, so the barrier stays closed. Recalculate: `due = parkingFee(entryAt, now) − amountPaid`, text the balance, and whitelist again after the top-up |
| **Arrives at the exit unpaid** | Barrier stays closed. Show or text the amount and how to pay (an attendant, a sign with the Paybill number, or an STK push if you know the phone from an earlier visit) |
| **Misread plate** (`KDA123X` read as `KDA12EX`) | Normalise every plate: upper case, remove spaces and hyphens. When an exit has no matching session, try confusable characters (O↔0, I↔1, B↔8, S↔5, Z↔2) against open sessions. If there's still no unique match, send it to an attendant with the `carUrl` picture. Never guess between two candidates |
| **No entry record** (entry camera missed it) | Charge `lostEntryFee`, or let an attendant set the entry time from CCTV |
| **Double read** at one camera | Ignore the same plate on the same camera within 60 s |
| **Barrier held open** (`controlMode 3`) | Open commands are rejected while the barrier is held open. Cancel with `controlMode 4` first |
| **Cloud or internet outage** | Plates already delivered to the camera still open the barrier. Payments can't be whitelisted until HCT is reachable, so keep a manual override at the booth |
| **Subscriber** | On "Subscribers": never charged, never added to "Paid exit" |

### Cleanup job (every few minutes)

- Remove "Paid exit" plates whose `paidUntil` has passed and whose session is still `PAID`. Mark those sessions `OPEN` again with the amount already paid, so the balance is calculated correctly next time.
- Flag sessions open longer than N days (abandoned cars, missed exits).
- Retry plates stuck at `status` `3` (delivery failed).

---

## 9. Reference implementation (TypeScript / Node 22)

Core logic only. The HCT client, SQLite store and SMS provider follow the same pattern as [`services/attendance-sms`](../../services/attendance-sms/README.md).

```ts
import { createHash, randomInt } from 'node:crypto';
import { parkingFee, type Tariff } from './tariff.ts';

type Gate = 'ENTRY' | 'EXIT';
interface PassingRecord { id: string; cameraId: string; licensePlate: string; dateTimeUTC: string; nameListId?: string; }

export const normalizePlate = (p: string) => p.toUpperCase().replace(/[^A-Z0-9]/g, '');
const hash = (s: string) => createHash('sha256').update(s).digest('hex');

export class Parking {
  constructor(private deps: {
    hct: { call<T>(path: string, body?: unknown): Promise<T> };
    store: SessionStore;               // your DB layer
    sms: { send(to: string, text: string): Promise<unknown> };
    tariff: Tariff;
    gates: Record<string, Gate>;       // cameraId → ENTRY | EXIT
    paidExitListId: string;
    subscriberListId?: string;
    exitWindowMinutes: number;
    now?: () => number;
  }) {}

  private now() { return this.deps.now?.() ?? Date.now(); }

  /** Called for each new passing record from the poller (already deduplicated by record id). */
  async onPassing(r: PassingRecord): Promise<void> {
    const { store, gates } = this.deps;
    const plate = normalizePlate(r.licensePlate);
    const at = Date.parse(r.dateTimeUTC);
    const gate = gates[r.cameraId];
    if (!gate || !plate) return;

    if (gate === 'ENTRY') {
      store.closeOpenAs(plate, 'MISSING_EXIT');
      store.openSession({ plate, entryAt: at, entryRecordId: r.id, entryCameraId: r.cameraId,
        status: r.nameListId === this.deps.subscriberListId ? 'SUBSCRIBER' : 'OPEN' });
      return;
    }

    const s = store.findActive(plate);
    if (!s) return store.flagForAttendant(r, 'no_matching_session');
    if (s.status === 'SUBSCRIBER') return store.close(s.id, at, r.id);
    if (s.status === 'PAID' && at <= s.paidUntil!) {
      store.close(s.id, at, r.id);
      // Fallback in case the camera didn't have the plate yet: opening an already open barrier is harmless.
      await this.openBarrier(r.cameraId);
      await this.removeFromWhitelist(s);
      return;
    }
    if (s.status === 'OPEN' && parkingFee(s.entryAt, at, this.deps.tariff) === 0) {
      store.close(s.id, at, r.id); // within the free grace period
      return this.openBarrier(r.cameraId);
    }
    store.markAtExitUnpaid(s.id, at); // attendant / signage / STK push
  }

  /** Called once per confirmed payment (already deduplicated by the provider's transaction id). */
  async onPayment(p: { plate: string; amount: number; phone: string; ref: string }): Promise<void> {
    const { store, tariff, sms } = this.deps;
    const s = store.findActive(normalizePlate(p.plate));
    if (!s) return store.saveUnmatchedPayment(p);

    const now = this.now();
    const paid = s.amountPaid + p.amount;
    const due = parkingFee(s.entryAt, now, tariff);
    store.addPayment(s.id, p);
    if (paid < due) {
      await sms.send(p.phone, `Received KES ${p.amount} for ${s.plate}. Balance KES ${due - paid}.`);
      return;
    }

    const paidUntil = now + this.deps.exitWindowMinutes * 60_000;
    const token = String(randomInt(0, 1_000_000)).padStart(6, '0');
    store.markPaid(s.id, { amountDue: due, amountPaid: paid, paidAt: now, paidUntil, phone: p.phone, tokenHash: hash(token) });
    await this.whitelist(s.id, s.plate, p.phone, now, paidUntil);
    await sms.send(p.phone,
      `Paid KES ${paid} for ${s.plate}. Exit token ${token}, valid until ${fmtTime(paidUntil)}. Thank you.`);
  }

  private async whitelist(sessionId: string, plate: string, phone: string, from: number, until: number) {
    await this.deps.hct.call('/api/hccgw/bi/v1/licensePlate/add', {
      nameListId: this.deps.paidExitListId,
      licensePlateList: [{ licensePlate: plate, personName: `Visitor ${sessionId.slice(-4)}`,
        personPhone: phone.replace(/\D/g, ''), startValidTime: iso(from), endValidTime: iso(until) }],
    });
    // The add API returns no ID: look it up so the plate can be removed later.
    this.deps.store.queueWhitelistIdLookup(sessionId, plate);
  }

  private async removeFromWhitelist(s: Session) {
    if (!s.whitelistPlateId) return; // the cleanup job retries, and endValidTime expires it anyway
    await this.deps.hct.call('/api/hccgw/anpr/v1/remove/scrip/licensePlate',
      { idList: [{ id: s.whitelistPlateId, nameListId: this.deps.paidExitListId }] });
  }

  private openBarrier(cameraId: string) {
    return this.deps.hct.call('/api/hccgw/bi/v1/anpr/barrierGate/control', { cameraId, controlMode: 1 });
  }
}
```

`iso()` must produce `yyyy-MM-ddTHH:mm:ss+03:00` in the **site's** time zone (see [Time formats](../reference/time-formats.md)), and `fmtTime()` formats the time for the SMS. The `SessionStore` interface is left out for brevity.

---

## 10. Test plan

| # | Scenario | Expected |
|---|---|---|
| 1 | Visitor enters, leaves after 10 min | Fee 0. The service opens the exit barrier with `barrierGate/control` (a few seconds' delay from polling) |
| 2 | Enters, pays 200 after 2 h 10 min, exits within 15 min | Receipt SMS with token; plate delivered to the camera (`status 2`); barrier opens by itself; session `CLOSED`; plate removed from the list |
| 3 | Pays, but exits 40 min later | Barrier stays closed; balance texted; opens after the top-up |
| 4 | Pays less than the fee | Balance SMS; not whitelisted |
| 5 | Same M-Pesa callback delivered twice | One payment recorded |
| 6 | Pays for a plate with no open session | Payment kept as unmatched for an attendant |
| 7 | Exit camera misreads one character | Confusable match finds the session, or an attendant gets the picture |
| 8 | Plate delivery fails (`status 3`) | Re-apply attempted; barrier opened by the API fallback at the exit |
| 9 | Subscriber plate | Never charged; opens via the "Subscribers" list |
| 10 | Internet down for 10 min | Delivered plates still open the barrier; sessions recorded with the correct times once polling resumes |
| 11 | Plate re-enters without an exit read | Old session `MISSING_EXIT`; new session opened |
| 12 | Exit token entered by the attendant | Barrier opens once; the token can't be reused |

---

## 11. Going further

- **Live occupancy:** open sessions = cars inside. Show free spaces on a sign or website.
- **Reports:** daily revenue, average stay and peak hours from the session table, or compare with HCT's passing records.
- **Pre-booking:** sell a slot online and add the plate to an allow-list on both gates for the booked period.
- **Monthly passes:** sell subscriptions that add the plate to "Subscribers" with `endValidTime` set to the end of the month.
- **Block-list:** add plates with unpaid balances or bans, and alert security on alarm `10500`.

Related: [ANPR guide](../guides/anpr.md) · [ANPR API reference](../reference/api/13-anpr.md) · [Alarms](../guides/alarms.md) · [Receiving events](../guides/receiving-events.md)
