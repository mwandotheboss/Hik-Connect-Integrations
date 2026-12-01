<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.7. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Access Control Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.7. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/acs/v1/remote/control`](#post-api-hccgw-acs-v1-remote-control) | Open door remotely. |
| GET | [`/api/hccgw/acs/v1/encryptinfo/get`](#get-api-hccgw-acs-v1-encryptinfo-get) | Get system Bluetooth encryption key. |
| POST | [`/api/hccgw/acs/v1/event/certificaterecords/search`](#post-api-hccgw-acs-v1-event-certificaterecords-search) | Search for access control card swiping records. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/list`](#post-api-hccgw-acspm-v1-accesslevel-list) | Get access level list of the system by condition. |
| POST | [`/api/hccgw/acspm/v1/maintain/overview/person/{id}/elementdetail`](#post-api-hccgw-acspm-v1-maintain-overview-person-id-elementdetail) | Get access level apply information of the person according to person ID. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/person/add`](#post-api-hccgw-acspm-v1-accesslevel-person-add) | Add access level by person. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/person/delete`](#post-api-hccgw-acspm-v1-accesslevel-person-delete) | Remove access level by person. |
| POST | [`/api/hccgw/acspm/v1/accesslevel/person/modify`](#post-api-hccgw-acspm-v1-accesslevel-person-modify) | Assign access level by person. |

<a id="post-api-hccgw-acs-v1-remote-control"></a>

### POST /api/hccgw/acs/v1/remote/control

Open door remotely.

**Request URL:** `{areaDomain}/api/hccgw/acs/v1/remote/control`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `remoteControl` | Req. | RemoteContro |  | l Body Operation content. |

#### Request example

```json
{
  "remoteControl": {
    "actionType": 1,
    "elementlist": [],
    "direction": 0,
    "areaId": "",
    "depthTraversal": 0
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
| `operationResult` | Req. | RemoteControlRe | sponse [] List of failures. If this parameter is empty, the operation succeeded. |

#### Response example

```jsonc
{
"data": {
{
"operationResult": [
{
"elementId": "",
"elementName": "",
"areaId": "",
"areaName": "",
"errorCode": ""
}
]
}
},
"errorCode": "0"
}
```

<a id="get-api-hccgw-acs-v1-encryptinfo-get"></a>

### GET /api/hccgw/acs/v1/encryptinfo/get

Get system Bluetooth encryption key.

**Request URL:** `{areaDomain}/api/hccgw/acs/v1/encryptinfo/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `encryptType` | Req. | String | Encryption type (AES128_CBC). |
| `authData` | Req. | String | Authentication information (32-byte hex data). |
| `vector` | Req. | String | Initialized vector (32-byte hex data). |
| `loopCount` | Req. | Integer | Times of loop when generating the encryption key. |

#### Response example

```json
{
  "data": {
    "encryptType": "",
    "authData": "",
    "vector": "",
    "loopCount": 0
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-acs-v1-event-certificaterecords-search"></a>

### POST /api/hccgw/acs/v1/event/certificaterecords/search

Search for access control card swiping records. Search for corresponding access control card swiping records by page according to start time and end time, access point ID, event type, and person name.

**Request URL:** `{areaDomain}/api/hccgw/acs/v1/event/certificaterecords/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageIndex` | Opt. | Integer | Body | The current page. The default value is 1. |
| `pageSize` | Opt. | Integer | Body | Number of records on each page, which is between 1 and 200. |
| `searchCriteria` | Opt. | Object | Body | Conditions for searching for card swiping records. |

**searchCriteria Details**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `beginTime` | Opt. | String | Begin time, ISO time format, e.g.: 2023-10- 21T11:08:23+08:00. |
| `endTime` | Opt. | String | End time, ISO time format, e.g.: 2023-10- 21T11:08:23+08:00. |
| `type` | Opt. | Integer | Searching time type, 0-client time (default value), 1-device time, 2-time of importing alarm information to database. |
| `eventTypes` | Opt. | String | Event type, seperate by comma. |
| `swipeAuthResult` | Opt. | Integer | Authentication result, 0: all, 1: succeed, 2: fail. |
| `elementIDs` | Opt. | String | Access control point, seperate by comma. |
| `searchType` | Opt. | Integer | 0: search by person, 1: search by card number, 0 by default. |
| `personCondition` | Opt. | Object | Person searching condition. It is valid when searchType equals 0. Details are as follows. |
| `cardNumber` | Opt. | String | Card number. It is valid when searchType is 1. |
| `temperatureStatus` | Opt. | Integer | Temperature status, 0-all, 1-normal, 2- exception, 3-unknown. |
| `maskStatus` | Opt. | Integer | Mask status, 0-all, 1-unknown, 2-no mask, 3- wearing mask. |

**personCondition Details**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `personIds` | Opt. | String | Person ID conflicts with person name, separated by comma. |
| `personName` | Opt. | String | Person name, fuzzy search. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 20,
  "searchCriteria": {
    "beginTime": "beginTime_8099b37eccb9",
    "endTime": "endTime_866cfe61fe68",
    "type": 0,
    "swipeAuthResult": 0,
    "searchType": 0,
    "temperatureStatus": 0,
    "maskStatus": 0,
    "eventTypes": "eventTypes_8b3f52764c58",
    "elementIDs": "elementIDs_0bd018ad8ff3",
    "cardNumber": "cardNumber_907d7ad05c5b",
    "personCondition": {
      "personIds": "personIds_5d2a11221093",
      "personName": "personName_209bdb6d5d02"
    }
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `errorMsg` | Req. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |
| `recordList` | Req. | RecordInfo [] | Department list. |
| `pageIndex` | Req. | Integer | Page No. |
| `pageSize` | Req. | Integer | Items per page. |
| `totalNum` | Req. | Integer | Total number. |

#### Response example

```json
{
  "errorCode": "0",
  "errorMsg": "",
  "data": {
    "totalNum": 4,
    "pageIndex": 1,
    "pageSize": 1,
    "recordList": []
  }
}
```

<a id="post-api-hccgw-acspm-v1-accesslevel-list"></a>

### POST /api/hccgw/acspm/v1/accesslevel/list

Get access level list of the system by condition. Currently add access level only via HCC/HCT. Users can contact technical support for guidance and help.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/accesslevel/list`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `accessLevelSearchRequest` | Req. | String |  | AccessLevelSe archRequest Request packet body. |

#### Request example

```json
{
  "accessLevelSearchRequest": {
    "pageIndex": 1,
    "pageSize": 20,
    "searchCriteria": {
      "accessLevelName": "",
      "associateResInfoList": []
    }
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `errorMsg` | Req. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |
| `accessLevelResponse` | Req. | AccessLevelRespo | nse AccessLevel list. |
| `pageIndex` | Req. | Integer | Page No. |
| `pageSize` | Req. | Integer | Items per page. |
| `totalNum` | Req. | Integer | Total number. |

#### Response example

```json
{
  "errorCode": "0",
  "errorMsg": "",
  "data": {
    "accessLevelResponse": {
      "pageIndex": 1,
      "pageSize": 1,
      "totalNum": 1,
      "accessLevelList": []
    }
  }
}
```

<a id="post-api-hccgw-acspm-v1-maintain-overview-person-id-elementdetail"></a>

### POST /api/hccgw/acspm/v1/maintain/overview/person/{id}/elementdetail

Get access level apply information of the person according to person ID.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/maintain/overview/person/{id}/elementdetail`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personId` | Req. | String |  | Url Param Person ID |
| `returnSuccess` | Opt. | Boolean | Body | Whether to return success information. It is false by default (not returned). |

#### Request example

```http
POST /api/hccgw/acspm/v1/maintain/overview/person/111222333/elementdetail
```

```json
{
  "returnSuccess": false
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `errorMsg` | Req. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |
| `elementDetailList` | Req. | ElementDetail [] | ElementDetail list. |

#### Response example

```json
{
  "errorCode": "0",
  "errorMsg": "",
  "data": {
    "elementDetailList": [
      {
        "id": "3e252f4f3e1a4831850abc06778fa484",
        "name": "AF6590718-Door 1",
        "type": 0,
        "elementStatus": {
          "errorCode": "",
          "status": 2
        },
        "certificateStatusList": [
          {
            "id": "377772357428962304",
            "errorCode": "THD_ISAPI_0x60000037",
            "status": 2,
            "type": 2
          }
        ]
      }
    ]
  }
}
```

<a id="post-api-hccgw-acspm-v1-accesslevel-person-add"></a>

### POST /api/hccgw/acspm/v1/accesslevel/person/add

Add access level by person.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/accesslevel/person/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personList` | Req. | Object[] | Body | List corresponding to person and access level. |

**Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `personId` | Opt. | String | Header | Person ID, which contains 1 to 18 digits. |
| `accessLevelIdList` | Opt. | String[] | Body | Access level list. Each access level ID should contain 1 to 18 digits. |

#### Request example

```json
{
  "personList": [
    {
      "personId": "aaaa",
      "accessLevelIdList": [
        "222",
        "333"
      ]
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |

**Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `accessLevelFailed` | Opt. | AccessLevelFailed |  |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-acspm-v1-accesslevel-person-delete"></a>

### POST /api/hccgw/acspm/v1/accesslevel/person/delete

Remove access level by person.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/accesslevel/person/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personList` | Req. | Object[] | Body | List corresponding to person and access level. |

**Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `personId` | Opt. | String | Body | Person ID, 1-18 digits. |
| `accessLevelIdList` | Opt. | String[] | Body | Access level list. Each access level ID should contain 1-18 digits. |
| `deleteAll` | Opt. | boolean | Body | Whether to delete all. accessLevelIdList is invalid when it is true. |

#### Request example

```json
{
  "personList": [
    {
      "personId": "aaaa",
      "deleteAll": false,
      "accessLevelIdList": [
        "222",
        "333"
      ]
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |

**Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `accessLevelFailed` | Opt. | AccessLevelFailed |  |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-acspm-v1-accesslevel-person-modify"></a>

### POST /api/hccgw/acspm/v1/accesslevel/person/modify

Assign access level by person.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/accesslevel/person/modify`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personList` | Req. | Object[] | Body | List corresponding to person and access level. |

**Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `personId` | Opt. | String | Body | Person ID, 1-18 digits. |
| `accessLevelIdList` | Opt. | String[] | Body | Person full access level list. Back-end check adding and deleting according to history data. Access level ID should contain 1-18 digits. |
| `deleteAll` | Opt. | boolean | Body | Whether to delete all. accessLevelIdList is invalid when it is true. |

#### Request example

```json
{
  "personList": [
    {
      "personId": "aaaa",
      "deleteAll": false,
      "accessLevelIdList": [
        "222",
        "333"
      ]
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |

**Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `accessLevelFailed` | Opt. | AccessLevelFailed |  |

#### Response example

```json
{
  "errorCode": "0"
}
```

