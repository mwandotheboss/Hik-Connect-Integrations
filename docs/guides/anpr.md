# ANPR: licence plates, lists and barrier gates

Automatic number-plate recognition for car parks, gated estates and logistics yards: manage allow-lists and block-lists of plates, search passing-vehicle records, and open barrier gates.

Reference: [ANPR APIs](../reference/api/13-anpr.md)

> 🧩 **End-to-end example:** [ANPR paid parking](../use-cases/anpr-parking-payments.md) covers entry and exit detection, fee rules, payment (M-Pesa), and whitelisting the plate so the exit barrier opens.

## One-time setup in the HCT portal

1. **Devices → Add** the ANPR camera, open its details and **enable the ANPR switch** (this subscribes the camera to the ANPR service).
2. In the **ANPR module → List Management**, create a list and **link the ANPR cameras** to it.
3. Only then do the list APIs work for that list.

## Plate lists

| Action | API | Notes |
|---|---|---|
| Find lists | `bi/v1/anpr/nameList/list` | Lists created in the portal |
| List contents | `bi/v1/nameList/detail` | |
| Add plates | `bi/v1/licensePlate/add` | ≤ 100 plates per batch recommended |
| Edit a plate | `bi/v1/licensePlate/update` | |
| Delete plates | `anpr/v1/remove/scrip/licensePlate` | |
| Re-apply plates that failed to reach cameras | `anpr/v1/licensePlate/apply/manual` | Prefer one camera at a time |

```json
POST /api/hccgw/bi/v1/licensePlate/add
{
  "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
  "licensePlateList": [
    { "licensePlate": "KDA123X", "personName": "Jane W", "personPhone": "254712345678",
      "startValidTime": "2026-12-01T00:00:00+03:00", "endValidTime": "2027-12-01T23:59:59+03:00" }
  ]
}
```

Applying plates to cameras is asynchronous. If a plate fails to apply, call the re-apply API. Watch for errors `VMS051001`, `VMS051002`, `VMS051010` (list not found), `VMS051025`–`VMS051028` and `VMS051070`/`VMS051072`. See [Error codes](../reference/error-codes.md).

## Passing vehicles

`POST /api/hccgw/bi/v1/anpr/passing/record/search` returns plate reads with time, camera, colour and pictures. It uses a `searchAfter` cursor for paging. **Recommended request interval: every 3–5 seconds** if you use it for near-real-time polling. Allow-list and block-list hits also arrive as **alarms** (`10500` block-list, `10501` allow-list) with `anprInfo` and `pictureInfo`. See [Alarms](alarms.md).

## Barrier gate

```json
POST /api/hccgw/bi/v1/anpr/barrierGate/control
{ "cameraId": "<anpr camera id>", "controlMode": 1 }
```

`controlMode`: 1 open, 2 close, 3 remain open, 4 cancel remain-open. While the gate is held open, open commands are rejected, so cancel remain-open first.
