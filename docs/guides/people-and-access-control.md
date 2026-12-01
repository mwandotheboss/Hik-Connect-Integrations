# People, credentials and access control

This guide covers the core HR and access-control lifecycle: departments, persons, credentials (face, card, fingerprint, PIN, QR), access levels, door control, and access records.

Reference: [Persons](../reference/api/08-person-related.md) · [Access control](../reference/api/07-access-control.md) · [Access levels](../reference/api/15-access-level.md)

## Data model

```mermaid
erDiagram
  DEPARTMENT ||--o{ DEPARTMENT : "parent of"
  DEPARTMENT ||--o{ PERSON : contains
  PERSON ||--o| FACE : has
  PERSON ||--o{ CARD : "has (max 2)"
  PERSON ||--o{ FINGERPRINT : "has (max 2)"
  PERSON ||--o| PIN : has
  ACCESS_LEVEL }o--o{ PERSON : "assigned to"
  ACCESS_LEVEL }o--o{ DOOR_OR_DEVICE : includes
  ACCESS_LEVEL }o--|| SCHEDULE_TEMPLATE : "valid during"
```

- A **person** belongs to one **department** (`groupId`) and has a validity window (`startDate`/`endDate`, with the year ≤ 2037).
- `personCode` is the **employee number**. It cannot be changed after creation. Use it as the join key with your HR system.
- **Credentials are applied to devices through access levels.** A person with no access level exists only in the cloud. Once linked, later changes to the person or their credentials sync automatically to every device in their access levels.
- Limits: 100 persons on the free tier, 50,000 on paid tiers; 2 cards and 2 fingerprints per person.

## Typical flow: onboard an employee

```mermaid
sequenceDiagram
  participant S as Your system (HR sync)
  participant H as HCT OpenAPI
  S->>H: groups/search (find or create department)
  S->>H: persons/add {groupId, firstName, lastName, gender, personCode, phone, email, startDate, endDate}
  H-->>S: personId
  S->>H: persons/photo {personId, photoData: base64}
  S->>H: persons/updatecards {personId, cardList}
  S->>H: persons/updatepincode {personId, pinCode}
  S->>H: accesslevel/list (find the right level)
  S->>H: accesslevel/person/add {personList:[{personId, accessLevelIdList}]}
  S->>H: maintain/overview/person/{id}/elementdetail (check device sync status)
```

### 1. Departments

| Action | API |
|---|---|
| List or search (tree; `depthTraversal` for sub-departments) | `POST /api/hccgw/person/v1/groups/search` |
| Add / update / delete | `groups/add`, `groups/update`, `groups/delete` |

### 2. Add the person

```json
POST /api/hccgw/person/v1/persons/add
{
  "groupId": "378117915440051200",
  "personCode": "EMP-0042",
  "firstName": "Jane", "lastName": "Wanjiru",
  "gender": 0,
  "phone": "+254712345678",
  "email": "jane@example.com",
  "startDate": "2026-12-01T00:00:00+03:00",
  "endDate": "2037-12-31T23:59:59+03:00"
}
→ { "data": { "personId": "379224379437087745", "personCode": "EMP-0042" }, "errorCode": "0" }
```

> Store the **phone number in E.164 format**. Integrations such as [attendance SMS](../use-cases/attendance-sms-notifications.md) read it straight from events.

**Shortcut:** `POST /api/hccgw/person/v1/persons/quick/add` creates the person, sets the face photo and PIN, and assigns access levels in one call. It returns `accessLevelFailed`, `pinCodeFailed` and `photoFailed` for partial failures.

### 3. Credentials

| Credential | API | Notes |
|---|---|---|
| Face photo | `persons/photo` `{personId, photoData}` | Base64 image; images over 200 KB are compressed. Use a clear, front-facing photo |
| Card (number known) | `persons/updatecards` `{personId, cardList:[{cardNo}]}` | Max 2. Returns `cardFailed` per card |
| Card (number not printed) | `persons/cardcollect` (read it on a device), then `persons/updatecards` | The device must support card enrolment |
| Fingerprint | `persons/fingercollect` (on a device), then `persons/updatefingers` | Must be collected on a device. Max 2 |
| PIN | `persons/updatepincode` `{personId, pinCode}` | Must be unique (`CCF038055`) |
| QR code | `persons/qrcode` `{personId, clientLocalTime}` | Returns Base64 `qrCodeData`. **Dynamic QR codes expire after 60 s.** The platform setting decides dynamic or static |

### 4. Read, search, update, delete

| Action | API |
|---|---|
| One person with all credentials | `persons/get` `{personId}` → `personInfo`, `cardList`, `fingerList`, `pinCode` |
| Search (paged; filter by name, email, phone) | `persons/list` |
| Update basic info (synced to devices) | `persons/update` |
| Delete (also removes them from devices) | `persons/delete` |

## Access levels

An **access level** groups doors and devices with a **schedule template** (when access is allowed).

| Action | API |
|---|---|
| List access levels | `POST /api/hccgw/acspm/v1/accesslevel/list` |
| Schedule templates | `POST /api/hccgw/acspm/v1/template/list` |
| Create / edit / delete a level | `access/level/add`, `access/level/update` (send the **full** object), `access/level/{id}/delete`, `access/level/delete` (batch) |
| Add or remove doors and devices in a level | `access/level/{id}/res/add`, `access/level/{id}/res/delete` |
| **Assign people** to levels | `accesslevel/person/add` `{personList:[{personId, accessLevelIdList}]}` |
| Remove people from levels | `accesslevel/person/delete` (`deleteAll: true` removes every level) |
| Replace a person's levels | `accesslevel/person/modify` |
| Check per-device apply status | `maintain/overview/person/{id}/elementdetail` |

Applying credentials to devices is **asynchronous**. Check `elementdetail` to confirm that each device received the person, especially after bulk imports. Offline devices catch up when they reconnect.

## Door control

```json
POST /api/hccgw/acs/v1/remote/control
{ "remoteControl": { "actionType": 1, "elementlist": ["<doorId>"], "direction": 0 } }
```

| `actionType` | Effect |
|---|---|
| 1 | Unlock (momentary open) |
| 2 | Lock |
| 3 | Remain unlocked |
| 4 | Remain locked |

> ⚠️ **An empty `elementlist` means all doors** (combined with `areaId`, where `-1` means all areas, and `depthTraversal`). Always send explicit door IDs from `POST /api/hccgw/resource/v1/areas/doors/get` unless you really mean "every door". Log who triggered each remote action.

The response's `operationResult` lists **failures only**. An empty list means every door succeeded.

Bluetooth access: `GET /api/hccgw/acs/v1/encryptinfo/get` returns the system Bluetooth encryption key for mobile-credential apps.

## Access records

`POST /api/hccgw/acs/v1/event/certificaterecords/search` returns card, face and fingerprint authentication history, filtered by time, result (`swipeAuthResult`: 0 all, 1 success, 2 fail), doors (`elementIDs`), person or card number, temperature status and mask status. Each [`RecordInfo`](../reference/objects.md#recordinfo-a3134) includes `attendanceStatus` and `direction` (1 entrance, 2 exit). For real-time records, subscribe to authentication messages. See [Receiving events](receiving-events.md).

## Error codes you will meet

| Code | Meaning |
|---|---|
| `CCF038009` | Department does not exist |
| `CCF038024` | Person ID already exists (duplicate `personCode`) |
| `CCF038029` | Person quota reached |
| `CCF038032` / `CCF038039` | Too many cards / fingerprints |
| `CCF038034` | Duplicate card number |
| `CCF038055` | Duplicate PIN |
| `CCF038007` | User not assigned to the access level |

Full list: [Error codes](../reference/error-codes.md).
