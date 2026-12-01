<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.11. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Maintenance Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.11. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/maintain/v1/offline/info/list`](#post-api-hccgw-maintain-v1-offline-info-list) | Search for resources that are offline within a specified time period. |
| POST | [`/api/hccgw/maintenance/v1/list/device/detail`](#post-api-hccgw-maintenance-v1-list-device-detail) | Get the device maintenance status details. |

<a id="post-api-hccgw-maintain-v1-offline-info-list"></a>

### POST /api/hccgw/maintain/v1/offline/info/list

Search for resources that are offline within a specified time period.

**Request URL:** `{areaDomain}/api/hccgw/maintain/v1/offline/info/list`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `areaId` | Opt. | String | Body | Area ID. Defaults to the root node when this field is absent. |
| `startTime` | Req. | long | Body | Start time (UTC in milliseconds). |
| `endTime` | Req. | long | Body | End time (UTC in milliseconds). |
| `orderBy` | Opt. | integer | Body | Sorting type: 0 (device ID, default value), 1 (offline times), 2 (offline time duration). |
| `pageSize` | Req. | integer | Body | Number of records on each page, range: [1,100]. |
| `page` | Req. | integer | Body | Page number, which starts from 1. |
| `queryType` | Req. | integer | Body | Resource type: 0 (device resource), 1 (logical resource). |

#### Request example

```json
{
  "areaId": "xxx",
  "startTime": 1739796526000,
  "endTime": 1739796526000,
  "orderBy": 1,
  "pageSize": 50,
  "page": 1,
  "queryType": 0
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `total` | Req. | Integer | Total number of search results. |
| `pageSize` | Req. | Long | Number of records on each page, range: [1,100]. |
| `page` | Req. | String[] | Page number. |
| `rows` | Req. | DeviceOfflineInf | o Offline resource/device information. |

#### Response example

```json
{
  "data": {
    "page": 1,
    "pageSize": 50,
    "total": 100,
    "rows": [
      {
        "id": "fjewiafew453215423j54kk325",
        "name": "menjin",
        "deviceSerial": "FK4599010",
        "areaId": "adeb59a933ea400e885e1c71384f2efd",
        "areaName": "group11111",
        "resourceType": 1002,
        "offlineCount": 1,
        "offlineDuration": 17459610
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-maintenance-v1-list-device-detail"></a>

### POST /api/hccgw/maintenance/v1/list/device/detail

Get the device maintenance status details.

**Request URL:** `{areaDomain}/api/hccgw/maintenance/v1/list/device/detail`

#### Request parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Header The maximum length is 64. |
| `page` | Req. | Number | Body Page number, the default value is 1. |
| `pageSize` | Opt. | Number | Body Number of records on each page, the default value is 10. |
| `areaId` | Opt. | String | Body Area ID, the default value is -1 (no device included). |
| `includeSubArea` | Opt. | String | Body Whether to include the sub areas of areaId: 0 (not include), 1 (include). |
| `exceptions` | Opt. | Number[] | Body Filter by exception type: 0 (all exceptions), 1 (device offline), 2 (disk exception), 3 (recording exception). No filtering when the array is empty. |
| `filterName` | Opt. | String | Body Filter by device name, device serial number, version number, or area name. |
| `deviceCategory` | Req. | Number | Body Device type: 2001 (encoding device). |

#### Request example

```json
{
  "page": 1,
  "pageSize": 10,
  "areaId": "001",
  "includeSubArea": "1",
  "exceptions": [
    1,
    2
  ],
  "filterName": "Device A",
  "deviceCategory": 2001
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `page` | Req. | number | Page number. |
| `pageSize` | Req. | number | Number of records on each page, range: [1,100]. |
| `totalNum` | Req. | number | Total number of search results. |
| `totalPage` | Req. | number | Total number of pages. |
| `hasNext` | Req. | boolean | Whether there is a next page. |
| `devices` | Req. | Device [] | Device data. |

#### Response example

```json
{
  "data": {
    "page": 1,
    "pageSize": 50,
    "total": 100,
    "rows": [
      {
        "id": "fjewiafew453215423j54kk325",
        "name": "menjin",
        "deviceSerial": "FK4599010",
        "areaId": "adeb59a933ea400e885e1c71384f2efd",
        "areaName": "group11111",
        "resourceType": 1002,
        "offlineCount": 1,
        "offlineDuration": 17459610
      }
    ]
  },
  "errorCode": "0"
}
```

