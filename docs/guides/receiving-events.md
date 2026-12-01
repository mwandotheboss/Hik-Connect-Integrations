# Receiving events: alarms and messages

Most useful integrations react to something that happened on site: a staff member badged in, a camera saw an intruder, a visitor pressed the intercom button, a truck braked hard. HCT delivers these through two queues and two delivery modes.

## Two queues: alarms vs messages

| | **Alarms** | **Messages** |
|---|---|---|
| What they are | Device events that matched an **alarm rule** you configured | **Raw** device events; no rule needed |
| Typical content | Motion, line crossing, intrusion, video loss, HDD errors, arming/disarming, card-swipe alarms, on-board driving alarms | **Access-control authentication** (card/face/fingerprint swipes, with attendance status), **video intercom calls** (`Msg140001`), **vehicle GPS and driving events** |
| Subscribe | `POST /api/hccgw/alarm/v1/mq/subscribe` | `POST /api/hccgw/rawmsg/v1/mq/subscribe` |
| Pull | `POST /api/hccgw/alarm/v1/mq/messages` | `POST /api/hccgw/rawmsg/v1/mq/messages` |
| Acknowledge | `POST /api/hccgw/alarm/v1/mq/messages/complete` | `POST /api/hccgw/rawmsg/v1/mq/messages/complete` |
| Filter values | `eventType` integers from [Alarm Type](../reference/data-dictionary.md#alarm-type) | `msgType` strings from [Message Type](../reference/data-dictionary.md#message-type) |
| Payload object | [`AlarmMsg`](../reference/objects.md#alarmmsg-a320) | [`Event(1)`](../reference/objects.md#event-1-a391) with `data` = [`DataBean`](../reference/objects.md#databean-a364) |

**Rule of thumb:** use **messages** for "who badged where and when" (attendance, access logs, intercom). Use **alarms** for security incidents you want rules, priorities and schedules on.

## Two delivery modes: polling vs webhook

| | Polling (pull) | Webhook (push) |
|---|---|---|
| How | You call `.../mq/messages` in a loop, process the batch, then call `.../complete` | HCT POSTs batches to your HTTPS endpoint |
| Latency | ~0.5–1 s with the recommended 500 ms loop | Near-real-time |
| Infrastructure | Outbound HTTPS only; works behind NAT/firewalls | Needs a public HTTPS endpoint with a valid certificate |
| Failure handling | Unacknowledged batches are redelivered | Retries (0–5, or unlimited for 2 h); after that, messages are kept for 1 month and support can re-push them |
| Setup | Subscribe | Configure the webhook (one per account), then subscribe |

> ⚠️ **Choose one.** The vendor guide warns that once a webhook is configured, events are pushed and polling "may no longer acquire messages". If you have already been polling and want to switch, contact Hikvision technical support. Plan the mode for each HCT account up front.

Subscriptions are needed in **both** modes. The webhook only changes how the subscribed events reach you.

## Subscribing

```jsonc
// Messages: subscribe to specific types (empty msgType = all)
POST /api/hccgw/rawmsg/v1/mq/subscribe
{ "subscribeType": 1, "msgType": ["Msg110001", "Msg110013", "Msg140001"] }

// Alarms: subscribeMode 0 = all types, 1 = by eventType
POST /api/hccgw/alarm/v1/mq/subscribe
{ "subscribeType": 1, "subscribeMode": 1, "eventType": [10002, 10103] }

// Unsubscribe: subscribeType 0
```

- Subscriptions are **cancelled automatically if not pulled for 2 days**. Re-subscribe every time your consumer starts; subscribing is idempotent.
- The alarm API returns `OPEN000016` ("alarm information is not subscribed") if you pull without a subscription. Re-subscribe and retry.
- Messages and alarms are kept in the queue for **3 days** by default.

## Polling loop

```mermaid
sequenceDiagram
  participant W as Your worker
  participant H as HCT
  W->>H: subscribe (on start-up)
  loop forever
    W->>H: POST .../mq/messages
    H-->>W: { batchId, remainingNumber, events[] }
    W->>W: process events idempotently (store, enqueue)
    W->>H: POST .../mq/messages/complete { batchId }
    Note over W: wait 500 ms (or 0 if remainingNumber > 0)
  end
```

Key rules from the vendor guide:

1. **Acknowledge with the `batchId`.** Until you call `complete`, you keep receiving the same batch. After `complete`, that batch is gone for good.
2. **Poll every 500 ms**, measured from the *end* of the `complete` call.
3. For alarms, `maxNumberPerTime` can be 100, 200, 300 (default), 400 or 500.
4. Persist or enqueue events **before** calling `complete`. If you crash between the two steps, you get the batch again (at-least-once delivery), which is safe if processing is idempotent.

```ts
// poll-messages.ts: uses HctClient from authentication.md
export async function runMessagePoller(hct: HctClient, msgTypes: string[], handle: (ev: any) => Promise<void>) {
  await hct.call('/api/hccgw/rawmsg/v1/mq/subscribe', { subscribeType: 1, msgType: msgTypes });
  for (;;) {
    try {
      const data = await hct.call<{ batchId: string; remainingNumber?: number; event?: any[] }>('/api/hccgw/rawmsg/v1/mq/messages', {});
      for (const ev of data?.event ?? []) await handle(ev); // handle() must be idempotent
      if (data?.batchId) await hct.call('/api/hccgw/rawmsg/v1/mq/messages/complete', { batchId: data.batchId });
      if (!data?.remainingNumber) await sleep(500);
    } catch (err) {
      console.error('poll failed', err);
      await sleep(5000); // back off; the batch will be redelivered
    }
  }
}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
```

Run **exactly one** poller per HCT account. Two pollers acknowledging each other's batches lose events.

## Delivery semantics

Design for these regardless of mode:

- **At-least-once:** duplicates happen (redelivered batches, webhook retries). Deduplicate on a stable key:
  - access events: `deviceSerial` + `serialNo` (device event serial number), falling back to `personId` + `occurTime` + `eventType`
  - alarms: `guid`
  - on-board messages: `uuid` (plus `update: true` means the same event came back with more pictures or video)
- **Out of order:** don't assume time order across devices or batches. Sort by the event time if order matters.
- **Late "offline" events:** when a device reconnects, it uploads events it stored while offline. Access events carry `currentEvent: 0` (offline/backfilled) or `1` (live). Alarms carry `dataRetransmission`, which says whether the alarm was uploaded in real time or re-sent later through ANR. The vendor guide defines the 0/1 values the opposite way in two places, so check the value against a real device before relying on it. Decide whether stale events should trigger real-time actions such as SMS.
- **Mixed time formats:** parse `occurTime`/`occurrenceTime` as ISO 8601 with an offset, falling back to `yyyy-MM-dd HH:mm:ss`.

## Event shapes you will see

### Access-control authentication (message)

The same inner structure arrives in both modes. Only the wrapper differs.

```jsonc
// Polling: data.event[i]
{
  "basicInfo": { "msgType": "Msg110013", "occurrenceTime": "...", "device": { "id": "...", "name": "...", "category": "accessControllerDevice" } },
  "data": {
    "openDoorInfo": {
      "event": {
        "basicInfo": {            // BasicInfo(2)
          "eventType": 110013,     // msgType without the "Msg" prefix
          "occurTime": "2026-01-30T15:40:07+08:00",
          "deviceSerial": "FZ8954256", "deviceName": "Front door terminal",
          "elementId": "...", "elementName": "...", "elementType": 1002,
          "areaId": "...", "areaName": "HQ",
          "cardReaderId": "...", "serialNo": 484, "currentEvent": 1
        },
        "intelliInfo": {          // IntelliInfo
          "personId": "549648292066532352",
          "firstName": "Leong", "lastName": "", "phoneNum": "",
          "groupId": "...", "fullPath": "SNS & HIK",
          "cardNumber": "3305386219",
          "authResult": 1,         // 1 success, 0 failure
          "attendanceStatus": 1,   // 0 undefined, 1 check-in, 2 check-out, 3/4 break start/end, 5/6 overtime start/end
          "personPicUrl": "https://..."   // pre-signed, expires (~1 h)
        }
      }
    }
  }
}
```

```jsonc
// Webhook: body.list[i] (type "event")
{ "type": "event",
  "basicInfo": { "eventType": "110013", "occurrenceTime": "...", "systemId": "...", "device": { ... } },
  "data": { "openDoorInfo": { "event": { "basicInfo": { ... }, "intelliInfo": { ... } } } } }
```

### Alarm

See the full field list in [`AlarmMsg`](../reference/objects.md#alarmmsg-a320). Key fields: `guid`, `alarmMainCategory`/`alarmSubCategory`, `eventSource.eventType`, `eventSource.sourceName`, `eventSource.deviceInfo.deviceSerial`, `timeInfo.startTime`, `alarmRule.name`, `alarmPriority.level`, `fileInfo.file[]` (snapshots/clips). In webhook batches, alarms have `"type": "alarm"`.

### Video intercom call (`Msg140001`)

`data.deviceTalkInfo` ([`DeviceTalkInfo`](../reference/objects.md#devicetalkinfo-a375)). Respond with `POST /api/hccgw/devcall/v1/call/receive` and open the door with `POST /api/hccgw/acs/v1/remote/control`. See [Video intercom](video-intercom.md).

### On-board monitoring (`Msg3300xx`, `Msg3350xx`)

`data.vehicleRelatedInfo` with `gpsInfo` and `vehicleInfo`. See [On-board monitoring](on-board-monitoring.md).

## Backfilling and reconciliation

Queues hold events for 3 days. To recover from a longer outage, or to audit, use the search APIs:

| Need | API |
|---|---|
| Card/face swipe history | `POST /api/hccgw/acs/v1/event/certificaterecords/search` ([RecordInfo](../reference/objects.md#recordinfo-a3134) includes `attendanceStatus` and `direction`) |
| Alarm history | `POST /api/hccgw/alarm/v1/alarmlog` |
| Daily attendance results | `POST /api/hccgw/attendance/v1/report/totaltimecard/list` |
| ANPR passing vehicles | `POST /api/hccgw/bi/v1/anpr/passing/record/search` |
