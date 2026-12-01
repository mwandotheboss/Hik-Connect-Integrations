<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.6. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Video Intercom Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.6. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/vims/v1/build/search`](#post-api-hccgw-vims-v1-build-search) | Search for buildings. |
| POST | [`/api/hccgw/vims/v1/room/search`](#post-api-hccgw-vims-v1-room-search) | Search for rooms. |
| POST | [`/api/hccgw/video/v1/isapi/proxypass`](#post-api-hccgw-video-v1-isapi-proxypass) | Transmit ISAPI protocol transparently. |
| POST | [`/api/hccgw/proxy/v1/isapi/proxypass`](#post-api-hccgw-proxy-v1-isapi-proxypass) | Transmit ISAPI protocol transparently. |
| POST | [`/api/hccgw/proxy/v1/areas/alarminputs/status/get`](#post-api-hccgw-proxy-v1-areas-alarminputs-status-get) | Get alarm input status. |
| POST | [`/api/hccgw/vims/v1/person/search`](#post-api-hccgw-vims-v1-person-search) | Search for residents. |
| POST | [`/api/hccgw/vims/v1/person/add`](#post-api-hccgw-vims-v1-person-add) | Add a resident. |
| POST | [`/api/hccgw/vims/v1/person/update`](#post-api-hccgw-vims-v1-person-update) | Update a resident. |
| POST | [`/api/hccgw/vims/v1/person/delete`](#post-api-hccgw-vims-v1-person-delete) | Delete a resident. |
| POST | [`/api/hccgw/vims/v1/tempauth/get`](#post-api-hccgw-vims-v1-tempauth-get) | Get temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/list`](#post-api-hccgw-vims-v1-tempauth-list) | Search for temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/add`](#post-api-hccgw-vims-v1-tempauth-add) | Add temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/update`](#post-api-hccgw-vims-v1-tempauth-update) | Update temporary passes. |
| POST | [`/api/hccgw/vims/v1/tempauth/delete`](#post-api-hccgw-vims-v1-tempauth-delete) | Delete temporary passes. |
| POST | [`/api/hccgw/devcall/v1/call/receive`](#post-api-hccgw-devcall-v1-call-receive) | Respond to calls. |

---

## Buildings and Rooms

<a id="post-api-hccgw-vims-v1-build-search"></a>

### POST /api/hccgw/vims/v1/build/search

Search for buildings.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/build/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageNum` | Req. | Integer | Body | Page number. |
| `pageSize` | Req. | Integer | Body | Page size. |
| `searchCriteria` | Req. | Object | Body | Search condition. Refer to BuildingSearchCriteria for details. |

#### Request example

```json
{
  "pageNum": 1,
  "pageSize": 64,
  "searchCriteria": {
    "areaId": "-1",
    "isContainSubArea": 1,
    "filterName": ""
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageNum` | Req. | Integer | Page number. |
| `pageSize` | Req. | Integer | Page size. |
| `totalNum` | Req. | Integer | Total records. |
| `buildList` | Req. | Building [] | List of building information. |

#### Response example

```jsonc
{
"data": {
{
"pageNum": 0,
"pageSize": 0,
"totalNum": 0,
"buildList": [
{
"buildId": "",
"buildName": "",
"areaId": "",
"areaName": "",
"totalRoom": 0,
"totalPerson": 0,
"deviceNames": ""
}
]
}
},
"errorCode": "0"
}
```

<a id="post-api-hccgw-vims-v1-room-search"></a>

### POST /api/hccgw/vims/v1/room/search

Search for rooms.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/room/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageNum` | Req. | Integer | Body | Page number. |
| `pageSize` | Req. | Integer | Body | Page size. |
| `searchCriteria` | Req. | Object | Body | Search condition. Refer to RoomSearchCriteria for details. |

#### Request example

```json
{
  "pageNum": 1,
  "pageSize": 64,
  "searchCriteria": {
    "areaId": "-1",
    "buildId": "",
    "isContainSubArea": 1,
    "filter": {
      "roomNum": "",
      "roomName": "",
      "personAmount": "",
      "email": "",
      "mainAccount": ""
    }
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageNum` | Req. | Integer | Page number. |
| `pageSize` | Req. | Integer | Page size. |
| `totalNum` | Req. | Integer | Total records. |
| `roomList` | Req. | RoomVO [] | List of room information. |

#### Response example

```jsonc
{
"data": {
{
"pageNum": 0,
"pageSize": 0,
"totalNum": 0,
"roomList": [
{
"roomId": "",
"roomName": "",
"roomNum": 0,
"buildId": "",
"buildName": "",
"areaId": "",
"areaName": "",
"personAmount": 0,
"mainAccount": "",
"email": "",
"phone": ""
}
]
}
},
"errorCode": "0"
}
```

---

## ISAPI Protocol Transmission

<a id="post-api-hccgw-video-v1-isapi-proxypass"></a>

### POST /api/hccgw/video/v1/isapi/proxypass

Transmit ISAPI protocol transparently.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/isapi/proxypass`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `method` | Req. | String | Body | Method (GET, POST, PUT, and DELETE). |
| `url` | Req. | String | Body | URL. |
| `id` | Req. | String | Body | Device ID. |
| `contentType` | Req. | String | Body | application/xml, application/ json, and application/x-www- form-urlencoded are supported. |
| `body` | Opt. | String | Body | Request parameters. |

#### Request example

```json
{
  "method": "GET",
  "url": "/ISAPI/PTZCtrl/channels/2/presets/1",
  "id": "85cff214670c4bc69a8d7436fb93576c",
  "contentType": "application/xml",
  "body": ""
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Req. | String | Prompt message. |
| `data` | Req. | String | Data returned by the successful request. |

#### Response example

```json
{
  "data": "<?xml version=\"1.0\" encoding=\"UTF-8\" ?><ResponseStatus version=\"2.0\" xmlns=\"http://www.isapi.org/ver20/XMLSchema\"><requestURL>/ISAPI/PTZCtrl/channels/2/presets/1</requestURL><statusCode>4</statusCode><statusString>Invalid Operation</statusString><subStatusCode>notSupport</subStatusCode></ResponseStatus>",
  "errorCode": "0"
}
```

<a id="post-api-hccgw-proxy-v1-isapi-proxypass"></a>

### POST /api/hccgw/proxy/v1/isapi/proxypass

Transmit ISAPI protocol transparently. Note This API shares the same request and response parameters with POST /api/hccgw/video/v1/ isapi/proxypass , and the parameters are transparently transmitted directly from OpenAPI to Hik- Connect.

**Request URL:** `{areaDomain}/api/hccgw/proxy/v1/isapi/proxypass`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `method` | Req. | String | Body | Method (GET, POST, PUT, and DELETE). |
| `url` | Req. | String | Body | URL. |
| `id` | Req. | String | Body | Device ID. |
| `contentType` | Req. | String | Body | application/xml, application/ json, and application/x-www- form-urlencoded are supported. |
| `body` | Opt. | String | Body | Request parameters. |

#### Request example

```json
{
  "method": "GET",
  "url": "/ISAPI/PTZCtrl/channels/2/presets/1",
  "id": "85cff214670c4bc69a8d7436fb93576c",
  "contentType": "application/xml",
  "body": ""
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Req. | String | Prompt message. |
| `data` | Req. | String | Data returned by the successful request. |

#### Response example

```json
{
  "data": "<?xml version=\"1.0\" encoding=\"UTF-8\" ?><ResponseStatus version=\"2.0\" xmlns=\"http://www.isapi.org/ver20/XMLSchema\"><requestURL>/ISAPI/PTZCtrl/channels/2/presets/1</requestURL><statusCode>4</statusCode><statusString>Invalid Operation</statusString><subStatusCode>notSupport</subStatusCode></ResponseStatus>",
  "errorCode": "0"
}
```

<a id="post-api-hccgw-proxy-v1-areas-alarminputs-status-get"></a>

### POST /api/hccgw/proxy/v1/areas/alarminputs/status/get

Get alarm input status. Note This API shares the same function with POST /api/hccgw/resource/v1/areas/alarminputs/ status/get (only difference: the request parameter alarmIntputId and alarmIntputID), and the parameters are transparently transmitted directly from OpenAPI to Hik-Connect.

**Request URL:** `{areaDomain}/api/hccgw/proxy/v1/areas/alarminputs/status/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `alarmIntputId` | Req. | Array[String] | Body | Alarm input ID set. You can get status of up to 8 resources at the same time. |

#### Request example

```json
{
  "alarmInputId": [
    "2c0a4ab9a2504de4842d95435f3a8620",
    "b35b8e9a9326418ca2198ed45709b5bd"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `alarmInput` | Req. | AlarmInputInfo [] | Returned alarm input status. If the requested alarm input ID does not exist, the returned information will not include the corresponding alarm input information. |

#### Response example

```json
{
  "data": {
    "alarmInput": [
      {
        "id": "0da41f0ac59c4debade796914f874148",
        "status": 2,
        "errorCode": "0"
      },
      {
        "id": "3d75a50c0ae84fc99c19581ef82d1b29",
        "status": 1,
        "errorCode": "0"
      }
    ]
  },
  "errorCode": "0"
}
```

---

## Residents

<a id="post-api-hccgw-vims-v1-person-search"></a>

### POST /api/hccgw/vims/v1/person/search

Search for residents.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/person/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageNum` | Req. | Integer | Body | Page number. |
| `pageSize` | Req. | Integer | Body | Page size. |
| `searchCriteria` | Req. | Object | Body | Search condition. Refer to ResidentSearchRequest for details. |

#### Request example

```json
{
  "pageNum": 0,
  "pageSize": 0,
  "searchRequest": {
    "areaId": "",
    "buildId": "",
    "isContainSubArea": 0,
    "filter": {
      "name": "",
      "roomNum": 0,
      "email": "",
      "phone": "",
      "type": 0,
      "isExpired": 0
    }
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageNum` | Req. | Integer | Page number. |
| `pageSize` | Req. | Integer | Page size. |
| `totalNum` | Req. | Integer | Total records. |
| `personList` | Req. | Person | List of person information. |

#### Response example

```jsonc
{
"data": {
{
"pageNum": 0,
"pageSize": 0,
"totalNum": 0,
"personList": [
{
"personId": "",
"firstName": "",
"lastName": "",
"phone": "",
"email": "",
"isExpired": 0,
"photoUrl": "",
"headPicUrl": "",
"roomList": [
{
"roomId": "",
"roomNum": 0,
"roomName": "",
"areaId": "",
"areaName": "",
"buildId": "",
"buildName": "",
"accountType": 0
}
]
}
]
}
},
"errorCode": "0"
}
```

<a id="post-api-hccgw-vims-v1-person-add"></a>

### POST /api/hccgw/vims/v1/person/add

Add a resident.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/person/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `alIds` | Opt. | String[] | Body | Access level ID. |
| `language` | Opt. | String | Body | Language used for sending emails to the resident, for example, zh_CN (Chinese). If this parameter is empty, the default language will be en (English). If the resident is added from the existing persons, this parameter is not required to be filled in. List of languages: en (English), it (Italiano), es (Español), de (Deutsch), fr (Français) pl (Polski), nl (Nederlands), pt (Português), ru (Русский), tr (Türkçe), ko ( ), zh_ TW (繁體中文), zh_CN (简体中 文), th (ภาษาไทย), vi (Tiếng Việt), ja (日本語), pt_BR (Português(Brasil)), ar (ةيبرعلا), id (Bahasa Indonesia) |
| `personBaseInfo` | Req. | PersonDTO | Body | Person basic information. |
| `roomList` | Req. | RoomDTO [] | Body | Resident room information. |

#### Request example

```json
{
  "personBaseInfo": {
    "id": "",
    "personCode": "",
    "groupId": "",
    "firstName": "",
    "lastName": "",
    "gender": 0,
    "phone": "",
    "email": "",
    "description": "",
    "startDate": "",
    "endDate": ""
  },
  "alIds": [
    ""
  ],
  "roomList": [
    {
      "roomId": "",
      "roomNum": 0,
      "buildId": "",
      "buildName": "",
      "areaId": "",
      "areaName": "",
      "accountType": 0
    }
  ],
  "language": ""
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `personId` | Req. | String | Person ID. |
| `failedResultList` | Opt. | FailedResult [] | The error list is returned only when the number of persons exceeds the limit. |

#### Response example

```json
{
  "data": {
    "personId": ""
  },
  "errorCode": "0"
}
```

#### Notes

- Refer to Add Resident for specific guidance.

<a id="post-api-hccgw-vims-v1-person-update"></a>

### POST /api/hccgw/vims/v1/person/update

Update a resident.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/person/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `alIds` | Opt. | String[] | Body | Access level ID. |
| `personBaseInfo` | Req. | Object | Body | Person basic information. Refer to PersonDTO for details. |
| `roomList` | Req. | RoomDTO [] | Body | Resident room information. |

#### Request example

```json
{
  "personBaseInfo": {
    "id": "",
    "personCode": "",
    "groupId": "",
    "firstName": "",
    "lastName": "",
    "gender": 0,
    "phone": "",
    "email": "",
    "description": "",
    "startDate": "",
    "endDate": ""
  },
  "alIds": [
    ""
  ],
  "roomList": [
    {
      "roomId": "",
      "roomNum": 0,
      "buildId": "",
      "buildName": "",
      "areaId": "",
      "areaName": "",
      "accountType": 0
    }
  ],
  "language": ""
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

#### Notes

- Refer to Update Resident for specific guidance.

<a id="post-api-hccgw-vims-v1-person-delete"></a>

### POST /api/hccgw/vims/v1/person/delete

Delete a resident.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/person/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `deleteList` | Req. | String[] | Body | ID of the resident to be deleted. |

#### Request example

```jsonc
{
"deleteList": [“string1”]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

#### Notes

- This API only deletes the linkage between the resident and the room(s). To completely delete the person, refer to POST /api/hccgw/person/v1/persons/delete .

---

## Temporary Passes

<a id="post-api-hccgw-vims-v1-tempauth-get"></a>

### POST /api/hccgw/vims/v1/tempauth/get

Get temporary passes.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/tempauth/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `id` | Req. | String | Body | Temporary pass ID (temporary person ID). |
| `clientLocalTime` | Req. | String | Body | Request time (in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |

#### Request example

```json
{
  "id": "237160983473358848",
  "clientLocalTime": "2022-10-28T11:08:23+08:00"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `openCount` | Req. | Integer | Allowed passes for each door. |
| `name` | Req. | String | Temporary pass name. |
| `startTime` | Req. | Long | Start time of the validity period (unit: ms). |
| `endTime` | Req. | Long | End time of the validity period (unit: ms). |
| `code` | Req. | String | base64. |
| `creatorId` | Req. | String | Creator ID. |
| `creatorName` | Req. | String | Creator name. |
| `expiredStatus` | Req. | Integer | Expiry status: 1-expired, 0-valid. |
| `password` | Req. | String | Password to open the door. |
| `accessLevelList` | Req. | AccessLevel | Access level information. |

#### Response example

```jsonc
{
"data": {
{
"openCount": 0,
"name": "",
"startTime": 0,
"endTime": 0,
"code": "",
"creatorId": "",
"creatorName": "",
"expiredStatus": 0,
"password": "",
"accessLevelList": [
{
"accessLevelId": "",
"accessLevelName": ""
}
]
}"},"errorCode": "0"}
```

<a id="post-api-hccgw-vims-v1-tempauth-list"></a>

### POST /api/hccgw/vims/v1/tempauth/list

Search for temporary passes.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/tempauth/list`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageNum` | Req. | Integer | Body | Page number. |
| `pageSize` | Req. | Integer | Body | Page size. |
| `searchRequest` | Opt. | Object | Body | Search conditions. Refer to TempAuthSearchRequest for details. |

#### Request example

```json
{
  "pageNum": 0,
  "pageSize": 0,
  "searchRequest": {
    "filter": {
      "name": ""
    }
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageNum` | Req. | Integer | Page number. |
| `pageSize` | Req. | Integer | Page size. |
| `totalNum` | Req. | Integer | Total records. |
| `tempAuthList` | Req. | TempAuth [] | List of temporary passes. |

#### Response example

```jsonc
{
"data": {
{
"pageNum": 0,
"pageSize": 0,
"totalNum": 0,
"tempAuthList": [
{
"id": "",
"name": "",
"openCount": 0,
"creatorId": "",
"creatorName": "",
"password": "",
"creatorEmail": "",
"startDate": 0,
"endDate": 0,
"expiredStatus": 0
}
]
}
},
"errorCode": "0"
}
```

<a id="post-api-hccgw-vims-v1-tempauth-add"></a>

### POST /api/hccgw/vims/v1/tempauth/add

Add temporary passes.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/tempauth/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `name` | Req. | String | Body | Temporary pass name. The maximum length is 32. |
| `openCount` | Req. | Integer | Body | Allowed passes for each door. The range is between 1 and 200. |
| `startTime` | Req. | String | Body | Start time of validity period (unit: ms, in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |
| `endTime` | Req. | String | Body | End time of validity period (unit: ms, in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |
| `clientLocalTime` | Req. | String | Body | Request time (in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |
| `alIds` | Opt. | String[] | Body | List of access level ID. Required for the Portal, optional for the Mobile Client. |

#### Request example

```json
{
  "name": "",
  "openCount": 0,
  "startTime": "",
  "endTime": "",
  "clientLocalTime": "",
  "alIds": [
    ""
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `id` | Req. | String | Temporary pass ID. |
| `openCount` | Req. | Integer | Times of opening door. |
| `name` | Req. | String | Temporary pass name. |
| `startTime` | Req. | Long | Start time of validity period (unit: ms). |
| `endTime` | Req. | Long | End time of validity period (unit: ms). |
| `code` | Req. | String | Base64 encoding. |
| `creatorId` | Req. | String | Creator ID. |
| `creatorName` | Req. | String | Creator name. |
| `expiredStatus` | Req. | Integer | Expiry status: 1-expired, 0-valid. |
| `password` | Req. | String | Password to open the door. |
| `accessLevelList` | Opt. | AccessLevel [] | Access level information. |

#### Response example

```jsonc
{
"data": {
{
"id": “”,
"openCount": 0,
"name": "",
"startTime": 0,
"endTime": 0,
"code": "",
"creatorId": "",
"creatorName": "",
"expiredStatus": 0,
"password": "",
"accessLevelList": [
{
"accessLevelId": "",
"accessLevelName": ""
}
]
}"},"errorCode": "0"}
```

#### Notes

- Refer to Add Temporary Pass for specific guidance.

<a id="post-api-hccgw-vims-v1-tempauth-update"></a>

### POST /api/hccgw/vims/v1/tempauth/update

Update temporary passes.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/tempauth/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `id` | Req. | String | Body | Temporary pass ID. |
| `name` | Req. | String | Body | Temporary pass name. The maximum length is 32. |
| `openCount` | Req. | Integer | Body | Allowed passes for each door. The range is between 1 and 200. |
| `startTime` | Req. | String | Body | Start time of validity period (in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |
| `endTime` | Req. | String | Body | End time of validity period (in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |
| `clientLocalTime` | Req. | String | Body | Current time of the request (in ISO 8601 format). Refer to ISO 8601 Time Format Instruction for details. |
| `alIds` | Opt. | String | Body | List of access level ID. Required for the Portal, optional for the Mobile Client. |

#### Request example

```json
{
  "id": "",
  "name": "",
  "openCount": 0,
  "startTime": "",
  "endTime": "",
  "clientLocalTime": "",
  "alIds": [
    ""
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vims-v1-tempauth-delete"></a>

### POST /api/hccgw/vims/v1/tempauth/delete

Delete temporary passes.

**Request URL:** `{areaDomain}/api/hccgw/vims/v1/tempauth/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `deleteList` | Req. | String[] | Body | List of temporary pass ID. |

#### Request example

```jsonc
{
"deleteList": [“string1”]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

---

## Video Intercom Calls

<a id="post-api-hccgw-devcall-v1-call-receive"></a>

### POST /api/hccgw/devcall/v1/call/receive

Respond to calls.

**Request URL:** `{areaDomain}/api/hccgw/devcall/v1/call/receive`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `recordId` | Req. | String | Body | Call record ID. The maximum length is 64. |
| `status` | Req. | Integer | Body | Operation type: 1-answer (when receiving calls), 2-not answer (when receiving calls), 3-hang up (after the call is picked up). |
| `userId` | Req. | String | Body | User ID of the called resident, which can be obtained from POST /api/hccgw/ platform/v1/users/get . |

#### Request example

```json
{
  "recordId": "",
  "userId": "",
  "status": "2"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

