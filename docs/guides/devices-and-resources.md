# Devices, areas and resources

Before you can do anything with video, alarms or access control, you need IDs: area IDs, device IDs and serials, camera IDs, door IDs. This guide shows how the resource model fits together and how to discover and manage it.

Reference: [Resource APIs](../reference/api/02-resource-related.md) · [Maintenance](../reference/api/11-maintenance.md) · [BI](../reference/api/12-bi.md)

## Model

```mermaid
flowchart TB
  A["Area (site / zone, nestable)"] --> A2["Sub-area"]
  D["Device (physical)<br/>NVR, IPC, face terminal, intercom, alarm panel, on-board DVR"] -- "exposes channels" --> R
  R["Logical resources"] --> C["Camera"]
  R --> AI["Alarm input"]
  R --> AO["Alarm output"]
  R --> DR["Door"]
  R --> V["Vehicle (on-board)"]
  A -- "contains" --> R
```

- **Device categories:** `encodingDevice`, `alarmDevice`, `accessControllerDevice`, `videoIntercomDevice`, `mobileDevice` (on-board).
- **Resource types:** `camera`, `alarmInput`, `alarmOutput`, `door`, `vehicle`.
- The IDs you need later: camera IDs (`resourceId`/`cameraID`) for video, door IDs (`elementId`) for door control and access levels, alarm input/output IDs for alarm rules and outputs.

## Discovery: build your resource cache

```text
areas/get                          → area tree (IDs, names, parents)
devices/get                        → all devices (filter by category, area)
devicedetail/get {deviceSerialNo}  → one device + its camera, alarm I/O and door channels
areas/cameras/get                  → cameras (by area, includeSubArea, device)
areas/doors/get                    → doors
areas/alarminputs/get, areas/alarmoutputs/get
timezone/get                       → time zone IDs (needed when adding devices)
```

Cache these locally and refresh them periodically or on demand. Resources change rarely, and repeated lookups use up your 5 req/s budget.

## Managing devices

| Action | API | Notes |
|---|---|---|
| Add | `devices/add` | `deviceCategory`, `deviceInfo` (`name`, `ezvizSerialNo`, `ezvizVerifyCode`, optional `userName`/`password`/`streamSecretKey`), `timeZone` (`id` from `timezone/get`, `applyToDevice`), optional `importToArea` (auto-import channels into an area) and `vehicleInfo` (on-board) |
| Edit | `devices/update` | |
| Delete | `devices/delete` | `deleteVehicle` also removes the linked vehicle |
| Refresh status now | `device/{deviceId}/refresh` | Synchronous status refresh |
| Snapshot | `device/capturePic` `{deviceSerial, channelNo}` | Returns a time-limited URL. Check `isEncrypted` |
| Camera thumbnail | `areas/cameras/thumbnail/get` `{cameraID, refresh}` | Time-limited URL |

Encrypted streams need the device's **stream encryption key**. The mobile SDKs call it `safeKey`, and `devices/add` takes it as `streamSecretKey`. On Hikvision devices this is usually the verification code printed on the label (`ezvizVerifyCode`) unless someone changed it. Store it securely server-side. See [Mobile SDKs](../mobile/README.md#the-safekey-verification-code).

## Areas

| Action | API |
|---|---|
| Create an area | `areas/add` `{parentAreaID, areaName}` |
| List / detail | `areas/get`, `areadetail/get` (returns `areaPath`) |
| Add channels to an area | `areas/resources/add` |
| Remove resources from an area | `areas/resources/delete` `{ids}` (deleting a vehicle's area deletes the vehicle) |

## Alarm inputs and outputs

| Action | API |
|---|---|
| Input status (armed, triggered, ...) | `areas/alarminputs/status/get` |
| Output status | `areas/alarmoutputs/status/get` |
| Switch an output on or off (siren, relay, gate) | `areas/alarmoutputs/control` |

## Health and maintenance

| Need | API |
|---|---|
| What was offline, and when, in a time window | `POST /api/hccgw/maintain/v1/offline/info/list` |
| Device health details (HDD, recording, exceptions) per area | `POST /api/hccgw/maintenance/v1/list/device/detail` |
| Service package usage (licences used and remaining, cloud storage) | `GET /api/hccgw/platform/v1/servicepackage` |

For live monitoring, subscribe to the maintenance **alarm types**: `10056`/`10057` camera online/offline, `50101` device offline, `50120` reconnected, HDD errors and so on. See [Alarm Type](../reference/data-dictionary.md#maintenance).

## People counting (BI)

`POST /api/hccgw/bi/v1/store/report/peopleflow` returns customer traffic (in and out counts) by time granularity (`timeType`) for retail-style analytics. Real-time people-flow data also appears in events under `data.flowRelatedInfo`.

## ISAPI pass-through (advanced)

`POST /api/hccgw/video/v1/isapi/proxypass` (and `POST /api/hccgw/proxy/v1/isapi/proxypass`) sends a raw ISAPI request (`method`, `url`, `contentType`, `body`) to a device through the cloud. Use it for device features the OpenAPI doesn't wrap. You need to know Hikvision's ISAPI protocol, and device-specific behaviour applies. Device errors come back as `THD_ISAPI_0x...` codes.
