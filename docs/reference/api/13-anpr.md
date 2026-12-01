<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.13. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# ANPR Related

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.13. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/bi/v1/anpr/nameList/list`](#post-api-hccgw-bi-v1-anpr-namelist-list) | Search for lists manually created by users on Hik Connect for Teams. |
| POST | [`/api/hccgw/bi/v1/licensePlate/add`](#post-api-hccgw-bi-v1-licenseplate-add) | Add license plates to a name list. |
| POST | [`/api/hccgw/bi/v1/nameList/detail`](#post-api-hccgw-bi-v1-namelist-detail) | Search for the details of a vehicle list. |
| POST | [`/api/hccgw/bi/v1/licensePlate/update`](#post-api-hccgw-bi-v1-licenseplate-update) | Edit a license plate. |
| POST | [`/api/hccgw/anpr/v1/remove/scrip/licensePlate`](#post-api-hccgw-anpr-v1-remove-scrip-licenseplate) | Delete license plates. |
| POST | [`/api/hccgw/anpr/v1/licensePlate/apply/manual`](#post-api-hccgw-anpr-v1-licenseplate-apply-manual) | Re-apply license plates. |
| POST | [`/api/hccgw/bi/v1/anpr/passing/record/search`](#post-api-hccgw-bi-v1-anpr-passing-record-search) | Search for passing vehicle records. |
| POST | [`/api/hccgw/bi/v1/anpr/barrierGate/control`](#post-api-hccgw-bi-v1-anpr-barriergate-control) | Control the barrier gate. |

<a id="post-api-hccgw-bi-v1-anpr-namelist-list"></a>

### POST /api/hccgw/bi/v1/anpr/nameList/list

Search for lists manually created by users on Hik Connect for Teams.

**Request URL:** `{areaDomain}/api/hccgw/bi/v1/anpr/nameList/list`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Content type: application/json. |

#### Request example

```json
{}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. See details in the data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `data` | Req. | Object | Response contents. |
| `-id` | Req. | String | Data ID. |
| `-name` | Req. | String | Data name. |
| `-color` | Req. | Integer | Labeled list color: red-1, yellow-2, orange-3, green-4, blue-5. |
| `-remark` | Req. | String | Descriptions. |
| `-type` | Req. | Integer | 0-Blocklist, 1-Allowlist. |
| `-licensePlateCount` | Req. | Integer | Number of license plates. |
| `-cameraList` | Req. | Array | Camera list. |
| `--cameraId` | Opt. | String | Camera ID. |
| `--cameraName` | Opt. | String | Camera name. |
| `--barrierGateOper` | Opt. | Integer | Barrier gate control. 0-no operation, 1-open barrier gate. |

#### Response example

```json
{
  "data": [
    {
      "cameraList": [],
      "id": "b0261a3fa993468a9f36a2c8e8bdfc8a",
      "licensePlateCount": 8,
      "name": "black",
      "remark": "",
      "type": 0
    },
    {
      "cameraList": [],
      "id": "71c71cc8dd90486db5217df4d93069d1",
      "licensePlateCount": 20,
      "name": "yjtest",
      "remark": "",
      "type": 1
    }
  ],
  "errorCode": "0"
}
```

<a id="post-api-hccgw-bi-v1-licenseplate-add"></a>

### POST /api/hccgw/bi/v1/licensePlate/add

Add license plates to a name list.

**Request URL:** `{areaDomain}/api/hccgw/bi/v1/licensePlate/add`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Content type: application/json. |
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `nameListId` | Req. | String | Name list ID. |
| `licensePlateList` | Req. | Array | License plate list. It is recommended to apply no more than 100 license plates per batch. |
| `licensePlate` | Req. | String | License plate number. The maximum length is 32. |
| `-personName` | Opt. | String | Vehicle owner name. The maximum length is 32. |
| `-personPhone` | Opt. | String | Phone number. The maximum length is 32. Only digits are allowed. |
| `-startValidTime` | Req. | String | Validity start time in ISO 8601 format, which is represented by "yyyy-MM- ddTHH:mm:ss+current time zone", e.g., |

#### Request example

```json
{
  "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
  "licensePlateList": [
    {
      "licensePlate": "A999",
      "personName": "bob",
      "personPhone": "123",
      "startValidTime": "2026-06-16T00:00:00+08:00",
      "endValidTime": "2028-06-16T23:59:59+08:00"
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |

#### Response example

```json
{
  "errorCode": "0"
}
```

#### Notes

- If a license plate fails to be applied, call the re-apply API: POST /api/hccgw/anpr/v1/licensePlate/ apply/manual to try again.

<a id="post-api-hccgw-bi-v1-namelist-detail"></a>

### POST /api/hccgw/bi/v1/nameList/detail

Search for the details of a vehicle list.

**Request URL:** `{areaDomain}/api/hccgw/bi/v1/nameList/detail`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Content type: application/json. |
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `id` | Req. | String | Name list ID. Required. |
| `page` | Opt. | Integer | Page number. If empty, the first page is returned by default. page*pageSize&lt;= 10000. |
| `pageSize` | Opt. | Integer | Number of records per page. The default value is 20 when empty. A list can contain up to 10,000 license plates. A maximum of 100 records can be retrieved per page. |

#### Request example

```json
{
  "id": "5f8d0d55-1234-5678-abcd-ef0123456789",
  "page": 1,
  "pageSize": 20
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-rows` | Req. | Object[] | License plate record list. |
| `--id` | Req. | String | License plate ID. |
| `--nameListId` | Req. | String | Name list ID. |
| `--licensePlate` | Req. | String | License plate number. |
| `--personName` | Opt. | String | Vehicle owner name. |
| `--personPhone` | Opt. | String | Phone number. |
| `--source` | Opt. | Integer | License plate information source. 0- person, 1-manually added. |
| `--startValidTime` | Req. | String | Validity start time. |
| `--endValidTime` | Req. | String | Validity end time. |
| `--status` | Req. | Integer | License plate delivery status. 0-not delivered, 1-delivering, 2-delivered, 3- delivery failed. |
| `--failedList` | Opt. | Object[] | List of failed delivery records. |
| `---cameraId` | Opt. | String | ID of the camera where delivery failed. |
| `---cameraName` | Opt. | String | Camera name. |
| `---areaName` | Opt. | String | Area name. |
| `---reason` | Opt. | String | Failure reason. |
| `-page` | Req. | Integer | Current page number. |
| `-pageSize` | Req. | Integer | Number of records per page. |
| `-total` | Req. | Integer | Total number of records. |
| `-totalPage` | Req. | String | Total number of pages. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "pageSize": 20,
    "rows": [
      {
        "id": "ee98ae82aaa74e6a9472b8ae080039ba",
        "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
        "licensePlate": "ZC",
        "personName": "aa",
        "personPhone": "123",
        "source": 1,
        "startValidTime": "2026-06-16T00:00:00+08:00",
        "endValidTime": "2028-06-16T23:59:59+08:00",
        "status": 3,
        "failedList": [
          {
            "cameraId": "ed76286fde684dac8efff26523004715",
            "failedType": 0,
            "reason": "VMS051009"
          }
        ]
      },
      {
        "id": "0a6efe8714b64141ad465592d7b70994",
        "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
        "licensePlate": "1234561",
        "personName": "aa",
        "personPhone": "123",
        "source": 1,
        "startValidTime": "2026-06-16T00:00:00+08:00",
        "endValidTime": "2028-06-16T23:59:59+08:00",
        "status": 3,
        "failedList": [
          {
            "cameraId": "ed76286fde684dac8efff26523004715",
            "failedType": 0,
            "reason": "VMS051009"
          }
        ]
      },
      {
        "id": "20a009c4d2fa40c4a6573aa6f0c76e89",
        "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
        "licensePlate": "123456",
        "personName": "aa",
        "personPhone": "123",
        "source": 1,
        "startValidTime": "2026-06-16T00:00:00+08:00",
        "endValidTime": "2028-06-16T23:59:59+08:00",
        "status": 3,
        "failedList": [
          {
            "cameraId": "ed76286fde684dac8efff26523004715",
            "failedType": 0,
            "reason": "VMS051009"
          }
        ]
      }
    ],
    "total": 3,
    "totalPage": 1,
    "page": 1
  }
}
```

<a id="post-api-hccgw-bi-v1-licenseplate-update"></a>

### POST /api/hccgw/bi/v1/licensePlate/update

Edit a license plate.

**Request URL:** `{areaDomain}/api/hccgw/bi/v1/licensePlate/update`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Content type: application/json. |
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `id` | Req. | String | License plate ID. |
| `licensePlate` | Req. | String | License plate number. The maximum length is 32. |
| `nameListId` | Req. | String | List ID. |
| `personName` | Opt. | String | Vehicle owner name. The maximum length is 32. |
| `personPhone` | Opt. | String | Phone number. The maximum length is 32. Only digits are allowed. |
| `startValidTime` | Req. | String | Validity start time in ISO 8601 format, which is represented by "yyyy-MM- ddTHH:mm:ss+current time zone", e.g., |

#### Request example

```json
{
  "id": "ee98ae82aaa74e6a9472b8ae080039ba",
  "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
  "licensePlate": "ZC1",
  "personName": "aa",
  "personPhone": "123",
  "startValidTime": "2026-06-16T00:00:00+08:00",
  "endValidTime": "2028-06-16T23:59:59+08:00"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |

#### Response example

```json
{
  "errorCode": "0"
}
```

#### Notes

- If a license plate fails to be applied, call the re-apply API: POST /api/hccgw/anpr/v1/licensePlate/ apply/manual to try again.

<a id="post-api-hccgw-anpr-v1-remove-scrip-licenseplate"></a>

### POST /api/hccgw/anpr/v1/remove/scrip/licensePlate

Delete license plates.

**Request URL:** `{areaDomain}/api/hccgw/anpr/v1/remove/scrip/licensePlate`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Content type: application/json. |
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `idList` | Req. | Array | License plate ID list. It is recommended to delete 20 license plates per batch. |
| `id` | Req. | String | License plate ID. |
| `nameListId` | Req. | String | Name list ID. |

#### Request example

```json
{
  "idList": [
    {
      "id": "109db445af5d4fa0941a362558a23047",
      "nameListId": "89e0f38fad6d4d35b2e587c866497a4a"
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-anpr-v1-licenseplate-apply-manual"></a>

### POST /api/hccgw/anpr/v1/licensePlate/apply/manual

Re-apply license plates. It is recommended that you re-apply license plates to a single camera every 3 seconds.

**Request URL:** `{areaDomain}/hccbi/anpr/v1/licensePlate/apply/manual`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Content type: application/json. |
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `nameListId` | Req. | String | Name list ID. |
| `licensePlateId` | Req. | String | License plate ID. |
| `cameraIdList` | Req. | String[] | List of failed camera IDs. A maximum of 3 cameras are allowed. |

#### Request example

```json
{
  "nameListId": "89e0f38fad6d4d35b2e587c866497a4a",
  "licensePlateId": "ee98ae82aaa74e6a9472b8ae080039ba",
  "cameraIdList": [
    "71c71cc8dd90486db5217df4d93069d1",
    "71c71cc8dd90486db5217df4d93069d2"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-bi-v1-anpr-passing-record-search"></a>

### POST /api/hccgw/bi/v1/anpr/passing/record/search

Search for passing vehicle records. The recommended request frequency is 3 to 5 seconds.

**Request URL:** `{areaDomain}/api/hccgw/bi/v1/anpr/passing/record/search`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `allCamera` | Req. | Boolean | Whether to search records of all cameras (logical resources). |
| `cameraIdList` | Opt. | String[] | Camera ID (logical resource ID). If allCamera = true, this field does not need to be configured. |
| `timeType` | Req. | Integer | 0 (time of client), 1 (time of local device). |
| `startTime` | Req. | String | Start time in ISO 8601 format, which is represented by "yyyy-MMddTHH: mm:ss +current time zone", e.g., "2024-08- 21T00:00:00+08:00". Refer to the datasheet for the supported search time range. |
| `endTime` | Req. | String | End time in ISO 8601 format, which is represented by "yyyy-MMddTHH: mm:ss +current time zone", e.g., "2024-08- 21T00:00:00+08:00". Refer to the datasheet for the supported search time range. |
| `licensePlate` | Opt. | String | License plate number. 0 to 512 characters are allowed. |
| `personName` | Opt. | String | Vehicle owner name. 0 to 512 characters are allowed. |
| `vehileModel` | Opt. | Integer[] | Vehicle type: 1-bus, 2-truck, 3-sedan, 4- minivan, 5-small-sized truck, 6-two- wheeler, 7-tricycle, 8-medium-sized coach, 9-motor vehicle, 10-non-motor vehicle, 11-suv/mpv, 12-small-sized vehicle, 13-mini sedan, 14-pickup truck, 15-container truck, 16-micro truck, 17- dump truck, 18-crane, 19-oil tank truck, 20-concrete mixer, 21-flatbed tow truck, 22-two-box vehicle, 23-three-box vehicle, 24-sport sedan, 25-small-sized coach, 26- large-sized coach, 27-pedestrian, 28-light truck, 29-medium and heavy truck, 30- school bus, 31-ambulance, 32-garbage truck, 33-cleaning vehicle, 34-operation vehicle. |
| `brand` | Opt. | Integer[] | Vehicle brand. Refer to Vehicle Brand . |
| `color` | Opt. | Integer | Vehicle color: 1-white, 2-silver, 3-gray, 4- deep gray, 5-black, 6-red, 7-blue, 8- deepBlue, 9-yellow, 10-green, 11-brown, 12-pink, 13-purple, 14-cyan, 15-orange. |
| `speedRangeStart` | Opt. | Integer | Minimum vehicle speed (unit: km/h). It can be empty, value range: (0,1000). |
| `speedRangeEnd` | Opt. | Integer | Maximum vehicle speed (unit: km/h). It can be empty, value range: (0,1000). |
| `country` | Opt. | Integer | Country/region. Refer to for details. |
| `direction` | Opt. | Integer | Direction: -1 (unknown), 0 (reverse), 1 (forward). |
| `pageSize` | Opt. | Integer | Number of records on each page. It can be empty, and the default value is 20 when it is empty. |
| `searchAfter` | Opt. | Object[] | Pagination parameter. Directly use nextSearchAfter returned in response message. If this field is absent, it defaults to the first page. |

#### Request example

```json
{
  "allCamera": false,
  "timeType": 0,
  "startTime": "2024-08-21T00:00:00+08:00",
  "endTime": "2024-10-21T00:00:00+08:00",
  "licensePlate": "licensePlate_f1c2d883c2cd",
  "personName": "personName_8ca9a70c3752",
  "nameListId": "nameListId_4f56745564be",
  "vehileModel": [],
  "brand": [],
  "color": 0,
  "speedRangeStart": 0,
  "speedRangeEnd": 0,
  "country": 0,
  "direction": 0,
  "pageSize": 0,
  "searchAfter": [
    {}
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-total` | Req. | Integer | Number of total records. |
| `-pageSize` | Req. | Integer | Number of records on each page. |
| `-page` | Req. | Integer | Current page number. |
| `-rows` | Req. | Object[] | Passing vehicle record information. |
| `--id` | Req. | String | Passing vehicle record ID. |
| `--name` | Req. | String | Resource name, corresponding to the resourceType. |
| `--deviceSerial` | Req. | String | Device serial number. |
| `--areaId` | Req. | String | Area ID. |
| `--areaName` | Req. | String | Area name. |
| `--resourceType` | Req. | Integer | Resource type. For devices: 2001 (encoding device), 2002 (access control device), 2008 (video intercom), 2010 (networking device), 2020 (broadcast), 2021 (on- board device), 2031 (cloud storage box); For logical resources: 1001 (camera), 1002 (door), 1003 (zone). |
| `--offlineCount` | Req. | Integer | Offline times. |
| `--offlineDuration` | Req. | Long | Offline duration, unit: millisecond. |
| `-nextSearchAfter` | Req. | Object[] | Pagination parameter, used as a parameter for the next time search. |

#### Response example

```json
{
  "data": {
    "rows": [
      {
        "id": "id_ebd543dee041",
        "areaId": "areaId_f426aee6795b",
        "areaName": "areaName_a41cc1413df4",
        "brand": 0,
        "cameraId": "cameraId_b9f4057e503d",
        "cameraName": "cameraName_2729817a2a66",
        "carColor": 0,
        "carUrl": "carUrl_aed7093b8b64",
        "licensePlateUrl": "licensePlateUrl_241f071845b1",
        "country": 0,
        "dateTime": "dateTime_c5096ae06ec8",
        "dateTimeUTC": "dateTimeUTC_7b798cc8332a",
        "direction": 0,
        "licensePlate": "licensePlate_b93e4857b7a3",
        "nameListId": "nameListId_bf121075b76f",
        "nameListName": "nameListName_607938ad69ef",
        "personName": "personName_46360e8a9799",
        "personPhone": "personPhone_a377bbbba9f0",
        "speed": 0,
        "vehileModel": 0,
        "timeDiff": 0
      }
    ],
    "total": 0,
    "totalPage": 0,
    "page": 0,
    "pageSize": 0,
    "nextSearchAfter": [
      {}
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-bi-v1-anpr-barriergate-control"></a>

### POST /api/hccgw/bi/v1/anpr/barrierGate/control

Control the barrier gate.

**Request URL:** `{areaDomain}/api/hccgw/bi/v1/anpr/barrierGate/control`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `cameraId` | Req. | String | Camera ID |
| `controlMode` | Req. | Integer | Control type: 1-open, 2-close, 3-remain open, 4-disable remain open. When the barrier is remained open, it is not allowed to open, you should disable remain open. |

#### Request example

```json
{
  "cameraId": "xxx",
  "controlMode": 1
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |

#### Response example

```json
{
  "errorCode": "0"
}
```

