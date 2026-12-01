# On-board (vehicle) monitoring

Fleet use cases: mobile DVRs or NVRs in vehicles, with GPS, ADAS and driver-monitoring (DMS) events, linked vehicles and drivers.

Reference: [On-board monitoring APIs](../reference/api/09-on-board-monitoring.md) · [Message Type → On-Board Monitoring](../reference/data-dictionary.md#on-board-monitoring-1)

## Model and rules

- **One on-board device ↔ one vehicle.** A device can't be linked to several vehicles.
- Adding a vehicle creates an **area with the same ID**. Deleting the vehicle (with `areas/resources/delete`) deletes the area.
- When you link a device to an existing vehicle, they must be in the **same area**. The device's channels are imported into the vehicle's area.
- Free package: up to **10 vehicles and 8 camera channels**.

## Setup flow

1. `resource/v1/devices/add` with `deviceCategory: "mobileDevice"` and `vehicleInfo` (link to an existing vehicle or create one).
2. Optional vehicle photo: `resource/v1/picture/uploadparam/get` returns an upload URL and `pictureKey`; upload the photo, then pass `pictureKey` (one picture per vehicle).
3. Manage vehicles: `areas/vehicles/add`, `areas/vehicles/{id}/update`, `areas/vehicles/get`. Fields include `licensePlateNo`, `vehicleType` (0 other, 1 car, 2 truck, 3 bus), driver name and phone, `deviceSerial`, `extend`.

## Drivers

| Action | API |
|---|---|
| Driver groups | `vehicle/v1/driverGroup/batchquery`, `add`, `update`, `batchdel` |
| Drivers (licence, photo, linked vehicles) | `vehicle/v1/driver/batchquery`, `add`, `update`, `batchdel` |
| Push driver faces to vehicle devices (for DMS identity checks) | `vehicle/v1/driverFace/distribution` (async) → `driverFace/status/query` |

## Events

- **Messages** (raw, real-time): GPS reports (`Msg330001`), panic button, ADAS warnings (forward collision, lane departure, ...), driving behaviour (sharp turn, harsh braking, speeding), DMS (smoking, phone use, fatigue, distraction, seat belt), ACC on/off, and person-vehicle match or mismatch. Payload: `data.vehicleRelatedInfo.gpsInfo` + `vehicleInfo`. Updates to the same event (more media) come with the same `uuid` and `update: true`.
- **Alarms** (rule-based): the same behaviours, under `alarmCategoryDriving`, plus device maintenance alarms. See [Alarm Type → On-Board Monitoring](../reference/data-dictionary.md#on-board-monitoring).
- **ACC status on demand:** `resource/v1/accstatus/search`. Don't call it more often than the guide recommends.

## Video

Live view, playback and two-way audio work with the JS SDK and the mobile SDKs, like other devices. For two-way audio with an on-board device, use **camera channel `1`**.
