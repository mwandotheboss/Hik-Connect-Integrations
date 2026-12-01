# Alarms: rules, linkages and logs

An **alarm** is a device event that matched an **alarm rule**. Rules decide which events become alarms, who is notified, with what priority, and on what schedule. Raw events that don't need rules (card swipes, intercom calls, GPS) are **messages**. See [Receiving events](receiving-events.md).

Reference: [Alarm APIs](../reference/api/03-alarm-related.md) · [Alarm Type codes](../reference/data-dictionary.md#alarm-type) · [AlarmMsg](../reference/objects.md#alarmmsg-a320)

## Flow

```mermaid
sequenceDiagram
  participant S as Your system
  participant H as HCT
  S->>H: alarmpriorities/get, receivingschedules/get, platform/v1/users/get
  S->>H: alarmrules/add {name, alarmMainCategory, alarmSubCategory, eventSource[], priority, schedule, notification}
  S->>H: alarmlinkage/add (optional: snapshot, linked camera, alarm output, email)
  S->>H: alarm/v1/mq/subscribe
  loop
    H-->>S: alarms (webhook push or mq/messages pull)
  end
  S->>H: alarmlog (history and search)
```

## Building a rule

1. **Pick the category.** Main category: `alarmCategoryVideo`, `alarmCategoryAlarmDetection`, `alarmCategoryMaintenance` or `alarmCategoryDriving`. Sub-category: `alarmSubCategoryCamera`, `alarmSubCategoryAlarmInput`, `alarmSubCategoryEncodingDevice`, `alarmSubCategoryMobileDevice`, `alarmSubCategoryVehicle`, ... See [Alarm Category](../reference/data-dictionary.md#alarm-category).
2. **Pick the sources and event types.** `eventSource` lists the resource IDs (cameras, inputs, devices) and event codes, for example `10002` motion, `10100` line crossing, `10103` intrusion. Use only event types the camera supports (its `abilitySet`; see [Capability Set](../reference/data-dictionary.md#capability-set)).
3. **Priority** from `alarmpriorities/get` (level 1 is the highest).
4. **Schedule** (arming schedule template) from `receivingschedules/get`.
5. **Notification recipients** from `platform/v1/users/get`.
6. **Ignore recurring:** suppress repeats within a time window.
7. Call `alarmrules/add`. The response returns the rule ID(s) ([`AlarmRuleOperation`](../reference/objects.md#alarmruleoperation-a328)).

Manage rules with `alarmrules/get` (filter by name, source, category, enabled state) and `alarmrules/update`.

## Linkage

`alarmlinkage/add` attaches actions to a rule: capture pictures, pop up or link cameras, trigger alarm outputs (sirens, relays), and send email. See [`LinkageConfig`](../reference/objects.md#linkageconfig-a3110).

## Consuming alarms

Subscribe with `POST /api/hccgw/alarm/v1/mq/subscribe` (`subscribeMode` 0 = all, 1 = by `eventType` list), then receive through a [webhook](webhooks.md) or [polling](receiving-events.md#polling-loop). Important fields in each alarm:

| Field | Use |
|---|---|
| `guid` | Unique alarm ID (dedup key) |
| `alarmMainCategory`, `alarmSubCategory`, `eventSource.eventType` | What happened |
| `eventSource.sourceName`, `sourceType`, `areaName`, `deviceInfo.deviceSerial` | Where |
| `timeInfo.startTime` / `startTimeLocal` | When (UTC and local) |
| `alarmRule.name`, `alarmPriority.level`, `alarmPriority.color` | Routing and UI |
| `fileInfo.file[]` | Snapshots and clips (time-limited URLs) |
| `currentEvent`, `dataRetransmission` | Live vs re-sent (ANR) |
| `anprInfo`, `queueRelatedInfo`, `vehicleRelatedInfo` | Type-specific extras |

## Alarm history

`POST /api/hccgw/alarm/v1/alarmlog` searches past alarms (by time, area, event type list). Use it for dashboards and backfills. Searches may be limited to 1-day windows.

## Solar cameras

- `POST /api/hccgw/alarm/v1/voltagesetting/set`: low-battery threshold for solar-powered cameras.
- `POST /api/hccgw/video/v1/video/device/wakeup`: wake a sleeping solar camera before live view.
