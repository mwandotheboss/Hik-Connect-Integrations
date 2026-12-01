# Video intercom: residents, visitor passes and calls

The video intercom module targets residential and multi-tenant buildings: buildings and rooms, the residents linked to rooms, temporary visitor passes (PIN and QR), and answering door-station calls.

Reference: [Video intercom APIs](../reference/api/06-video-intercom.md)

## Model

- **Buildings → rooms** are created in the HCT or HCC portal (adding rooms through the API is not supported). Search them with `vims/v1/build/search` and `vims/v1/room/search`.
- A **resident** is a person linked to one or more rooms. All [person credential APIs](people-and-access-control.md#3-credentials) work for residents too.
- If a room's building has devices, a new resident automatically gets that building's access level.

## Residents

| Action | API | Notes |
|---|---|---|
| Search | `vims/v1/person/search` | Returns the resident plus linked rooms |
| Add | `vims/v1/person/add` | `personBaseInfo` (new person, or `id` of an existing person) + `roomList`. Returns `failedResultList` when a room is full (`VMS038005`) |
| Update | `vims/v1/person/update` | **Send every room the resident should keep.** Rooms you leave out are unlinked. For basic info only, use `person/v1/persons/update` |
| Remove from rooms | `vims/v1/person/delete` | Only unlinks rooms. Use `person/v1/persons/delete` to delete the person |

Flow (add resident): `room/search` → (optional) `accesslevel/list` → `vims/v1/person/add` → add face, card, PIN with the person APIs.

## Temporary passes (visitors)

```json
POST /api/hccgw/vims/v1/tempauth/add
{
  "name": "Courier - Flat 4B",
  "openCount": 2,
  "startTime": "2026-12-01T09:00:00+03:00",
  "endTime":   "2026-12-01T18:00:00+03:00",
  "clientLocalTime": "2026-12-01T08:55:00+03:00",
  "alIds": ["<accessLevelId>"]
}
```

The response includes `password` (door PIN) and `code` (Base64 QR image). Share them with the visitor over your own channel (SMS, WhatsApp, email).

- `openCount`: allowed passes per door (1–200).
- **QR codes:** a *dynamic* QR code expires 60 seconds after it is fetched, or as soon as a newer one is used. Call `vims/v1/tempauth/get` again every 60 seconds while the visitor's screen is open. A *static* QR code is valid for the whole pass period. The HCT platform setting decides which type you get.
- Manage passes with `tempauth/list`, `tempauth/get`, `tempauth/update` and `tempauth/delete`.

## Answering door-station calls

```mermaid
sequenceDiagram
  participant D as Door station
  participant H as HCT
  participant S as Your backend
  participant A as Resident app / web
  S->>H: rawmsg/v1/mq/subscribe {msgType:["Msg140001"]}
  D->>H: call
  H-->>S: Msg140001 event (deviceTalkInfo) via webhook/poll
  S->>A: push "Visitor at gate" + live view (JS SDK / HPNetSDK two-way audio)
  A->>S: answer / decline
  S->>H: devcall/v1/call/receive {recordId, userId, status}
  A->>S: open door
  S->>H: acs/v1/remote/control {actionType:1, elementlist:[doorId]}
```

`devcall/v1/call/receive` `status`: 1 answer, 2 decline, 3 hang up (after answering). `userId` comes from `platform/v1/users/get`.
