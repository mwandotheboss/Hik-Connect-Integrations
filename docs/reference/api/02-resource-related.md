<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.2. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Resource-Related Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.2. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/resource/v1/devices/add`](#post-api-hccgw-resource-v1-devices-add) | Add device by specifying the device serial No., etc. |
| POST | [`/api/hccgw/resource/v1/devices/update`](#post-api-hccgw-resource-v1-devices-update) | Edit device information. |
| POST | [`/api/hccgw/resource/v1/devices/get`](#post-api-hccgw-resource-v1-devices-get) | Get the device list by specifying device information. |
| POST | [`/api/hccgw/resource/v1/devicedetail/get`](#post-api-hccgw-resource-v1-devicedetail-get) | Search for and get the device information by device serial No. |
| POST | [`/api/hccgw/resource/v1/devices/delete`](#post-api-hccgw-resource-v1-devices-delete) | Delete device by the specifying device ID, etc. |
| POST | [`/api/hccgw/resource/v1/device/capturePic`](#post-api-hccgw-resource-v1-device-capturepic) | Capture pictures by camera channel. |
| POST | [`/api/hccgw/resource/v1/device/{deviceId}/refresh`](#post-api-hccgw-resource-v1-device-deviceid-refresh) | Synchronously refresh device status. |
| POST | [`/api/hccgw/resource/v1/areas/add`](#post-api-hccgw-resource-v1-areas-add) | Add area by specifying area-related information. |
| POST | [`/api/hccgw/resource/v1/areas/get`](#post-api-hccgw-resource-v1-areas-get) | Get the area list. |
| POST | [`/api/hccgw/resource/v1/areadetail/get`](#post-api-hccgw-resource-v1-areadetail-get) | Get area information by specifying area ID. |
| POST | [`/api/hccgw/resource/v1/areas/resources/add`](#post-api-hccgw-resource-v1-areas-resources-add) | Add resource to area by specifying the resource information. |
| POST | [`/api/hccgw/resource/v1/areas/resources/delete`](#post-api-hccgw-resource-v1-areas-resources-delete) | Delete resources from an area by resource IDs. |
| POST | [`/api/hccgw/resource/v1/areas/cameras/get`](#post-api-hccgw-resource-v1-areas-cameras-get) | Get camera list by specifying the camera information. |
| POST | [`/api/hccgw/resource/v1/areas/alarmoutputs/get`](#post-api-hccgw-resource-v1-areas-alarmoutputs-get) | Get the information of alarm output resource. |
| POST | [`/api/hccgw/resource/v1/areas/alarminputs/get`](#post-api-hccgw-resource-v1-areas-alarminputs-get) | Get information of alarm input resources. |
| POST | [`/api/hccgw/resource/v1/areas/alarminputs/status/get`](#post-api-hccgw-resource-v1-areas-alarminputs-status-get) | Get the alarm input status. |
| POST | [`/api/hccgw/resource/v1/areas/alarmoutputs/control`](#post-api-hccgw-resource-v1-areas-alarmoutputs-control) | Edit alarm output status. |
| POST | [`/api/hccgw/resource/v1/areas/alarmoutputs/status/get`](#post-api-hccgw-resource-v1-areas-alarmoutputs-status-get) | Get alarm output status. |
| POST | [`/api/hccgw/resource/v1/areas/cameras/thumbnail/get`](#post-api-hccgw-resource-v1-areas-cameras-thumbnail-get) | Get camera thumbnail by specifying camera information. |
| POST | [`/api/hccgw/resource/v1/areas/doors/get`](#post-api-hccgw-resource-v1-areas-doors-get) | Get door information. |
| POST | [`/api/hccgw/resource/v1/timezone/get`](#post-api-hccgw-resource-v1-timezone-get) | Get the time zone list. |

---

## Physical Resources

<a id="post-api-hccgw-resource-v1-devices-add"></a>

### POST /api/hccgw/resource/v1/devices/add

Add device by specifying the device serial No., etc.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/devices/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `deviceCategory` | Req. | Device |  | Category Body Device category. The maximum length is 32. |
| `deviceInfo` | Req. | DeviceInfo | Body | Device information. |
| `importToArea` | Opt. | ImportToArea | Body | Whether to import to area automatically. |
| `timeZone` | Req. | TimeZone | Body | Time zone information. |
| `vehicleInfo` | Opt. | VehicleInfo(3) | Body | On-Board device information. |

#### Request example

```json
{
  "deviceCategory": "encodingDevice",
  "deviceInfo": {
    "name": "ceshi",
    "ezvizSerialNo": "G81652987",
    "ezvizVerifyCode": "hcc12345",
    "userName": "",
    "password": "",
    "streamSecretKey": ""
  },
  "importToArea": {
    "areaID": "",
    "enable": "0"
  },
  "timeZone": {
    "id": "26",
    "applyToDevice": "1"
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
| `addDeviceResponse` | Opt. | AddDeviceRespon | se The information returned for adding devices. |

#### Response example

```json
{
  "data": {
    "addDeviceResponse": {
      "failed": 1,
      "succeeded": 0,
      "total": 1,
      "deviceList": [
        {
          "alias": "ceshi",
          "deviceId": "",
          "deviceSerial": "G81652987",
          "errorCode": "EVZ20010"
        }
      ]
    }
  },
  "errorCode": "0"
}
```

#### Notes

- This node is required when the device category is on-board device.

<a id="post-api-hccgw-resource-v1-devices-update"></a>

### POST /api/hccgw/resource/v1/devices/update

Edit device information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/devices/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `deviceInfo` | Req. | DeviceInfo |  | (2) Body Device information. |
| `timeZone` | Opt. | TimeZone | Body | Time zone information. |

#### Request example

```json
{
  "deviceInfo": {
    "id": "4606458718594636bb0487029f759684",
    "name": "NVR_test221",
    "userName": "admin",
    "password": "Abc12345"
  },
  "timeZone": {
    "id": "19",
    "applyToDevice": "1"
  }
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

<a id="post-api-hccgw-resource-v1-devices-get"></a>

### POST /api/hccgw/resource/v1/devices/get

Get the device list by specifying device information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/devices/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `areaId` | Opt. | String | Body | Area ID, which is used exclusively with jobNumber. |
| `deviceCategory` | Opt. | String | Body | Device category (encoding device, on-board device, alarm device,etc.). The maximum length is 32. When the node jobNumber is involved, multiple device categories can be configured (separated by comma); in other cases, searching by multiple device categories is not supported. |
| `filter` | Opt. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `matchKey` | Opt. | String | Body | Fuzzy search; search fields including device name, device serial No., and device version. |
| `jobNumber` | Opt. | String | Body | Work order No. The maximum length is 128. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 10,
  "deviceCategory": "encodingDevice",
  "areaId": "420be45bdeb2407c84dc58b3caf056c4",
  "filter": {
    "matchKey": "0",
    "jobNumber": "0"
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | GetDevicesResVo | Device list structure. |

#### Response example

```json
{
  "data": {
    "pageIndex": 1,
    "pageSize": 10,
    "totalCount": 2,
    "device": [
      {
        "id": "037d62d6cf0744e39d2274b64fdd279c",
        "name": "10.18.67.249",
        "category": "encodingDevice",
        "type": "iDS-9664NXI-I8/X",
        "serialNo": "J88106219",
        "version": "V4.60.110 build 220303",
        "timeZone": "30",
        "onlineStatus": 1,
        "addTime": "2022-06-20 11:12:10"
      },
      {
        "id": "4481afd6a2ee425eaa9ad77e8fe491f0",
        "name": "F68147103",
        "category": "encodingDevice",
        "type": "DS-9664NI-I8",
        "serialNo": "F68147103",
        "version": "V4.40.220 build 210125",
        "timeZone": "30",
        "onlineStatus": 1,
        "addTime": "2022-06-20 01:35:10"
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-devicedetail-get"></a>

### POST /api/hccgw/resource/v1/devicedetail/get

Search for and get the device information by device serial No.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/devicedetail/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `deviceSerialNo` | Req. | String | Body | Device serial No. The maximum length is 16. |

#### Request example

```json
{
  "deviceSerialNo": "F68147103 "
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
| `device` | Opt. | GetDeviceInfo | The returned device information. |

#### Response example

```json
{
  "data": {
    "device": {
      "baseInfo": {
        "id": "5c263e4293c84eae81720e9e481e33ad",
        "name": "F68147103",
        "category": "encodingDevice",
        "serialNo": "F68147103",
        "version": "V4.40.220 build 210125",
        "type": "DS-9664NI-I8",
        "streamEncryptEnable": "1",
        "availableCameraChannelNum": "4",
        "availableAlarmInputChannelNum": "10",
        "availableAlarmOutputChannelNum": "14"
      },
      "cameraChannel": [
        {
          "id": "5b206babd3fd4439b4884acb86e8bd89",
          "name": "IPCamera 01",
          "no": "1",
          "online": "0",
          "area": {
            "id": "",
            "name": ""
          }
        },
        {
          "id": "1c693dbf435e4e5ca048d4dd7efbb33b",
          "name": "IPdome",
          "no": "2",
          "online": "1",
          "area": {
            "id": "",
            "name": ""
          }
        }
      ],
      "alarmInputChannel": [
        {
          "id": "1facb548c63746eb8c3eea5b510495d8",
          "name": "D 201",
          "no": "201",
          "online": "1",
          "area": {
            "id": "",
            "name": ""
          }
        },
        {
          "id": "dc7b7129f14a424fa8d04bfc846c0343",
          "name": "D 202",
          "no": "202",
          "online": "1",
          "area": {
            "id": "",
            "name": ""
          }
        }
      ],
      "alarmOutputChannel": [
        {
          "id": "3a900e5c84b64ab9b0bb1e92089c8c23",
          "name": "A 1",
          "no": "1",
          "online": "1",
          "area": {
            "id": "",
            "name": ""
          }
        },
        {
          "id": "4c5fbf177a5c43efa265479e0f9fbb61",
          "name": "A 2",
          "no": "2",
          "online": "1",
          "area": {
            "id": "",
            "name": ""
          }
        }
      ],
      "onlineStatus": 1,
      "timeZoneID": "30"
    }
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-devices-delete"></a>

### POST /api/hccgw/resource/v1/devices/delete

Delete device by the specifying device ID, etc.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/devices/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `deviceID` | Req. | String[] | Body | Device ID. |
| `deviceCategory` | Req. | String | Body | Device category. The maximum length is 32. |
| `deleteVehicle` | Opt. | Integer | Body | Whether to delete the vehicle synchronously: 0-no (by default), 1-yes. |

#### Request example

```json
{
  "deviceID": [
    "4ab20c2f3ba54daea4e0f569b622c362"
  ],
  "deviceCategory": "encodingDevice"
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

<a id="post-api-hccgw-resource-v1-device-capturepic"></a>

### POST /api/hccgw/resource/v1/device/capturePic

Capture pictures by camera channel.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/device/capturePic`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `deviceSerial` | Req. | String[] | Body | Camera serial No. |
| `channelNo` | Req. | Integer | Body | Camera channel No. |

#### Request example

```json
{
  "deviceSerial": "F68147103",
  "channelNo": 1
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |
| `captureUrl` | Opt. | String | Returned captured picture URL (valid for 15 minutes). |
| `isEncrypted` | Req. | Integer | Whether the picture is encypted: 1- encrypted, 0-not encrypted. After stream encryption is enabled for device, the captured picture will be encrypted and requires decryption. For picture decryption needs, please contact the technical support for relevant guide documents. |

#### Response example

```jsonc
{
"data": {
"captureUrl":"http://10.19.215.172:31677/hcc-dev-2/hccopen/capture/2023-01-12/F68147103/1/29668554-c828-44ed-b13c-faba96c3697c.jpeg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20230112T024359Z&X-Amz-SignedHeaders=host&X-Amz-Expires=900&X-Amz-Credential=minio123%2F20230112%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Signature=64065497a8b887c1845f4443029096c12daf220533a8ae3bf4662d8f4414a6ff"
"isEncrypted": 0
},
"errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-device-deviceid-refresh"></a>

### POST /api/hccgw/resource/v1/device/{deviceId}/refresh

Synchronously refresh device status.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/device/{deviceId}/refresh`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `deviceId` | Req. | String | Path | Device ID. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `deviceId` | Req. | String | Device ID. |
| `status` | Opt. | Integer | Device network status: 0-offline, 1- online. |
| `errorCode` | Opt. | String | Error code, returned when refreshing device status failed. |

#### Response example

```json
{
  "data": {
    "deviceId": "1aed864a17214f4f8d43f258b9bb4d88",
    "status": 1
  },
  "errorCode": "0"
}
```

---

## Logical Resources

<a id="post-api-hccgw-resource-v1-areas-add"></a>

### POST /api/hccgw/resource/v1/areas/add

Add area by specifying area-related information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `parentAreaID` | Req. | String | Body | Parent area ID. The maximum length is 32. |
| `areaName` | Req. | String | Body | Area name. The maximum length is 64. |

#### Request example

```json
{
  "parentAreaID": "-1",
  "areaName": "test_mgz2"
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
| `areaID` | — | String | Area ID created. |

#### Response example

```json
{
  "data": {
    "areaID": "1aed864a17214f4f8d43f258b9bb4d88"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-get"></a>

### POST /api/hccgw/resource/v1/areas/get

Get the area list.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Opt. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `parentAreaID` | Opt. | String | Body Parent area ID, which can be used to get the corresponding child area list. All areas are included if this node is empty or "-1". The maximum length is 32. |
| `includeSubArea` | Opt. | String | Body Whether to get the corresponding child areas: 0 (only get the parent area), -1 (get all corresponding child areas under the parent area). |

#### Request example

```json
{
  "pageIndex": "1",
  "pageSize": "10",
  "filter": {
    "parentAreaID": "-1",
    "includeSubArea": 1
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
| `totalCount` | Req. | String | Number of total records. |
| `pageIndex` | Req. | String | The current page. |
| `pageSize` | Req. | String | Number of records on each page. |
| `area` | Opt. | BriefArea |  |

#### Response example

```json
{
  "data": {
    "totalCount": 2,
    "pageIndex": 1,
    "pageSize": 10,
    "area": [
      {
        "id": "1d3797d6f5c84b4c9720f2d1453b3516",
        "name": "10.18.67.249",
        "parentAreaID": "-1",
        "existSubArea": "0"
      },
      {
        "id": "d9eaa479588b48cb9f79a59ab5fb41b9",
        "name": "F68147103",
        "parentAreaID": "-1",
        "existSubArea": "0"
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areadetail-get"></a>

### POST /api/hccgw/resource/v1/areadetail/get

Get area information by specifying area ID.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areadetail/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `areaID` | Opt. | String[] | Body | The list of area IDs. |

#### Request example

```json
{
  "areaID": [
    "1d3797d6f5c84b4c9720f2d1453b3516",
    "d9eaa479588b48cb9f79a59ab5fb41b9",
    "test"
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
| `area` | Opt. | BriefArea | Area information. |

#### Response example

```json
{
  "data": {
    "area": [
      {
        "id": "1d3797d6f5c84b4c9720f2d1453b3516",
        "name": "10.18.67.249",
        "parentAreaID": "-1",
        "existSubArea": 0,
        "areaPath": "area0->area1->area2"
      },
      {
        "id": "d9eaa479588b48cb9f79a59ab5fb41b9",
        "name": "F68147103",
        "parentAreaID": "-1",
        "existSubArea": 0
      },
      {
        "id": "test",
        "message": "Area is not exist([id=test]){VMS021101}",
        "errorCode": "VMS021101"
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-resources-add"></a>

### POST /api/hccgw/resource/v1/areas/resources/add

Add resource to area by specifying the resource information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/resources/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `areaID` | Req. | String | Body | Area ID. The maximum length is 32. |
| `devChannel` | Req. | Object[] | Body | Resource information. See details in the devChannel Object Description below. |

#### Request example

```json
{
  "areaID": "1d3797d6f5c84b4c9720f2d1453b3516",
  "devChannel": [
    {
      "resourceName": "D 201",
      "resourceType": "alarmInput",
      "channelID": "564138cd313d41dab82b41e73757edaa"
    }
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
| `resource` | — | ResourceAddResult [] | Area-related information. |

#### Response example

```json
{
  "data": {
    "areaID": "1d3797d6f5c84b4c9720f2d1453b3516",
    "devChannel": [
      {
        "id": "239a3b48baf64f20bdce8aee4a84d917",
        "name": "D 201",
        "channelID": "564138cd313d41dab82b41e73757edaa",
        "resourceType": "alarmInput",
        "errorCode": "0"
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-resources-delete"></a>

### POST /api/hccgw/resource/v1/areas/resources/delete

Delete resources from an area by resource IDs.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/resources/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `ids` | Req. | String[] | Body | Area ID. The maximum length is 32. |

#### Request example

```json
{
  "ids": [
    "1d3797d6f5c84b4c9720f2d1453b3516"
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

<a id="post-api-hccgw-resource-v1-areas-cameras-get"></a>

### POST /api/hccgw/resource/v1/areas/cameras/get

Get camera list by specifying the camera information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/cameras/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Req. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `areaID` | Opt. | String | Body Area ID. All areas are included if this node is empty. The maximum length is 32. |
| `includeSubArea` | Opt. | String | Body Whether to include cameras in the child area: 0 (No), -1 (yes). It is 0 (No) when deviceID or deviceSerialNo is specified. |
| `deviceSerialNo` | Opt. | String | Body Device serial No. The maximum length is 32. |
| `cameraID` | Opt. | String[] | Body Camera ID. The maximum length is 32. |

#### Request example

```json
{
  "pageIndex": "1",
  "pageSize": "10",
  "filter": {
    "areaID": "-1",
    "includeSubArea": "1",
    "deviceID": "",
    "deviceSerialNo": "",
    "cameraID": [
      "ba1e16a1f1084a93a7dc72b21609c380",
      "b6ddbebb36584a51858edbba30c7283c"
    ]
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
| `totalCount` | Req. | Integer | Number of total pages. |
| `pageIndex` | Req. | Integer | The current page. |
| `pageSize` | Req. | Integer | Number of records on each page. |
| `camera` | — | CameraInfo [] | Camera-related information. |

#### Response example

```json
{
  "data": {
    "totalCount": 2,
    "pageIndex": 1,
    "pageSize": 10,
    "camera": [
      {
        "id": "ba1e16a1f1084a93a7dc72b21609c380",
        "name": "Camera 13",
        "abilitySet": "1,21,22,2002,2021,2022",
        "online": "1",
        "area": {
          "id": "128bb54e279144b0a0d324b36b8f262b",
          "name": "10.66.250.14"
        },
        "device": {
          "devInfo": {
            "id": "497c3301093b4678b32033a8dad10dab",
            "category": "0",
            "serialNo": "J32355571",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "00889ceac8c44267904b2c500bc1420b",
            "no": "13"
          }
        }
      },
      {
        "id": "b6ddbebb36584a51858edbba30c7283c",
        "name": "IPcamera1",
        "abilitySet": "1,21,22,2002,2015,2016,2021,2022,2023,2024,2027,2029,2030",
        "online": "1",
        "area": {
          "id": "b105274991b2460097a0cd5c83399cfe",
          "name": "10.66.250.104"
        },
        "device": {
          "devInfo": {
            "id": "f401a9a6d4e743618ddd4b2dae9e3866",
            "category": "0",
            "serialNo": "J32353319",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "0090c1cd4bf44379b500cbbc67085217",
            "no": "61"
          }
        }
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-alarmoutputs-get"></a>

### POST /api/hccgw/resource/v1/areas/alarmoutputs/get

Get the information of alarm output resource.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/alarmoutputs/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Req. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `areaID` | Opt. | String | Body Area ID. All areas are included if this node is empty. The maximum length is 32. |
| `includeSubArea` | Req. | String | Body Whether to include cameras in the child area: 0 (No), 1 (yes). It is 0 (No) when deviceID or deviceSerialNo is specified. The maximum length is 1. |
| `deviceID` | Opt. | String | Body Device ID. The maximum length is 32. |
| `deviceSerialNo` | Opt. | String | Body Device serial No. The maximum length is 32. |

#### Request example

```json
{
  "pageIndex": "1",
  "pageSize": "10",
  "filter": {
    "areaID": "-1",
    "includeSubArea": "1",
    "deviceID": "",
    "deviceSerialNo": ""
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
| `totalCount` | Req. | String | Number of total pages. |
| `pageIndex` | Req. | String | The current page. |
| `pageSize` | Req. | String | Number of records on each page. |
| `alarmOutput` | — | AlarmInfo [] | Information of alarm output resource. |

#### Response example

```json
{
  "data": {
    "totalCount": 2,
    "pageIndex": 1,
    "pageSize": 10,
    "alarmOutput": [
      {
        "id": "4944007e0a154eabaa8ee9c337f0525c",
        "name": "A 1",
        "abilitySet": "",
        "online": "1",
        "area": {
          "id": "2174986f377c4a75a10e03e757be33f6",
          "name": "10.66.8.48"
        },
        "device": {
          "devInfo": {
            "id": "2ee24be89de1467faaf4d9f33ddebb48",
            "category": "0",
            "serialNo": "J72878604",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "b58a0172ab504c9f98060456a3c7069f",
            "no": "1"
          }
        }
      },
      {
        "id": "488615f2caa944b1b7507efd7bb08c23",
        "name": "A 2",
        "abilitySet": "",
        "online": "1",
        "area": {
          "id": "2174986f377c4a75a10e03e757be33f6",
          "name": "10.66.8.48"
        },
        "device": {
          "devInfo": {
            "id": "2ee24be89de1467faaf4d9f33ddebb48",
            "category": "0",
            "serialNo": "J72878604",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "373398c10ef3464d86ea850fcd2184e2",
            "no": "2"
          }
        }
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-alarminputs-get"></a>

### POST /api/hccgw/resource/v1/areas/alarminputs/get

Get information of alarm input resources.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/alarminputs/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Req. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `areaID` | Opt. | String | Body Area ID. All areas are included if this node is empty. The maximum length is 32. |
| `includeSubArea` | Req. | String | Body Whether to include cameras in the child area: 0 (No), 1 (yes). It is 0 (No) when deviceID or deviceSerialNo is specified. The maximum length is 1. |
| `deviceID` | Opt. | String | Body Device ID. The maximum length is 32. |
| `deviceSerialNo` | Opt. | String | Body Device serial No. The maximum length is 32. |

#### Request example

```json
{
  "pageIndex": "1",
  "pageSize": "10",
  "filter": {
    "areaID": "-1",
    "includeSubArea": "1",
    "deviceID": "",
    "deviceSerialNo": ""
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
| `totalCount` | Req. | String | Number of total pages. |
| `pageIndex` | Req. | String | The current page. |
| `pageSize` | Req. | String | Number of records on each page. |
| `alarmInput` | — | AlarmInfo [] | Information of alarm input resources. |

#### Response example

```json
{
  "data": {
    "totalCount": 2,
    "pageIndex": 1,
    "pageSize": 10,
    "alarmOutput": [
      {
        "id": "4944007e0a154eabaa8ee9c337f0525c",
        "name": "A 1",
        "abilitySet": "",
        "online": "1",
        "area": {
          "id": "2174986f377c4a75a10e03e757be33f6",
          "name": "10.66.8.48"
        },
        "device": {
          "devInfo": {
            "id": "2ee24be89de1467faaf4d9f33ddebb48",
            "category": "0",
            "serialNo": "J72878604",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "b58a0172ab504c9f98060456a3c7069f",
            "no": "1"
          }
        }
      },
      {
        "id": "488615f2caa944b1b7507efd7bb08c23",
        "name": "A 2",
        "abilitySet": "",
        "online": "1",
        "area": {
          "id": "2174986f377c4a75a10e03e757be33f6",
          "name": "10.66.8.48"
        },
        "device": {
          "devInfo": {
            "id": "2ee24be89de1467faaf4d9f33ddebb48",
            "category": "0",
            "serialNo": "J72878604",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "373398c10ef3464d86ea850fcd2184e2",
            "no": "2"
          }
        }
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-alarminputs-status-get"></a>

### POST /api/hccgw/resource/v1/areas/alarminputs/status/get

Get the alarm input status.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/alarminputs/status/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `alarmIntputID` | Req. | Array[String] | Body | Alarm input ID set. You can get statuses of up to 8 resources at the same time. |

#### Request example

```json
{
  "alarmInputID": [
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

<a id="post-api-hccgw-resource-v1-areas-alarmoutputs-control"></a>

### POST /api/hccgw/resource/v1/areas/alarmoutputs/control

Edit alarm output status.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/alarmoutputs/control`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `alarmOutputOperation` | Req. | Object[] | Body | Alarm output status. |

**filter Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `alarmOutputID` | Req. | String | Body Alarm output ID. The maximum length is 32. |
| `operation` | Req. | Integer | Body Whether to enable: 0 (No), -1 (yes). |

#### Request example

```json
{
  "alarmOutputOperation": [
    {
      "alarmOutputID": "b58a0172ab504c9f98060456a3c7069f",
      "operation": 1
    }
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
| `alarmOutputOperation` | — | AlarmOutputOper | ation [] Information related to alarm output control. |

#### Response example

```json
{
  "data": {
    "alarmOutputOperation": [
      {
        "alarmOutputID": "b58a0172ab504c9f98060456a3c7069f",
        "alarmOutputState": 1,
        "errorCode": "0"
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-alarmoutputs-status-get"></a>

### POST /api/hccgw/resource/v1/areas/alarmoutputs/status/get

Get alarm output status.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/alarmoutputs/status/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `alarmOutputID` | Req. | String[] | Body | Alarm output ID set. |

#### Request example

```json
{
  "alarmOutputID": [
    "b58a0172ab504c9f98060456a3c7069f"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Type | Description |
|---|---|---|
| `alarmOutput` | AlarmOutputState [] | Body Information related to alarm output status. |

#### Response example

```json
{
  "data": {
    "alarmOutput": [
      {
        "id": "b58a0172ab504c9f98060456a3c7069f",
        "status": 1,
        "errorCode": "0"
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-cameras-thumbnail-get"></a>

### POST /api/hccgw/resource/v1/areas/cameras/thumbnail/get

Get camera thumbnail by specifying camera information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/cameras/thumbnail/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `cameraID` | Req. | String | Body | Camera ID. The maximum length is 32. |
| `refresh` | Req. | Integer | Body | Whether to refresh and get the camera thumbnail: 0 (do not refresh), 1(refresh). |

#### Request example

```json
{
  "cameraID": "ba1e16a1f1084a93a7dc72b21609c380",
  "refresh": 1
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Type | Description |
|---|---|---|
| `pictureURL` | String | Body Thumbnail URL (valid for a day). |
| `isEncrypted` | Integer | Body Whether the picture is encypted: 1-encrypted, 0-not encrypted. After stream encryption is enabled for device, the captured picture will be encrypted and requires decryption. For picture decryption needs, please contact the technical support for relevant guide documents. |

#### Response example

```jsonc
{
"data": {
"pictureURL": "https://testuslite.ezvizlife.com:443/https://testuslite.ezvizlife.com/image/pic/ad3fc9cb47854fceadcf27abe4da87b8?c=59c1da51"
"isEncrypted": 0
},
"errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-doors-get"></a>

### POST /api/hccgw/resource/v1/areas/doors/get

Get door information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/doors/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Req. | Object | Body | Search condition. The maximum length is 64. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `areaID` | Opt. | String | Body | Area ID. All areas are included if this node is empty. The maximum length is 32. |
| `includeSubArea` | Req. | String | Body | Whether to include cameras in the child area: "0" (No), "1" (yes). It is 0 (No) when deviceID or deviceSerialNo is specified. The maximum length is 1. |
| `deviceID` | Opt. | Opt. | Body | Device ID. The maximum length is 32. |
| `deviceSerialNo` | Opt. | Opt. | Body | Device serial No. The maximum length is 32. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 10,
  "filter": {
    "areaID": "-1",
    "includeSubArea": "1",
    "deviceID": "",
    "deviceSerialNo": ""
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
| `totalCount` | Req. | String | Number of total pages. |
| `pageIndex` | Req. | String | The current page. |
| `pageSize` | Req. | String | Number of records on each page. |
| `door` | — | AlarmInfo [] | Information of alarm input resources. |

#### Response example

```json
{
  "data": {
    "totalCount": 2,
    "pageIndex": 1,
    "pageSize": 10,
    "door": [
      {
        "id": "9365880922bf49bd8df94cafccf9214c",
        "name": "Door TEST 02",
        "online": "1",
        "area": {
          "id": "e3c8840f789a4203ba45f9f106dc9da3",
          "name": "APP video intercom testing"
        },
        "device": {
          "devInfo": {
            "id": "a4a7ba685065471bae03cf039f23d901",
            "category": "0",
            "serialNo": "K14891504",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "288329024512665601",
            "no": "2"
          }
        }
      },
      {
        "id": "b1c47d5d318e438b910f0a38fcc0d54a",
        "name": "Door TEST 01",
        "online": "1",
        "area": {
          "id": "e3c8840f789a4203ba45f9f106dc9da3",
          "name": "APP video intercom testing"
        },
        "device": {
          "devInfo": {
            "id": "a4a7ba685065471bae03cf039f23d901",
            "category": "0",
            "serialNo": "K14891504",
            "streamSecretKey": ""
          },
          "channelInfo": {
            "id": "288329024512665600",
            "no": "1"
          }
        }
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-timezone-get"></a>

### POST /api/hccgw/resource/v1/timezone/get

Get the time zone list.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/timezone/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `systemTimeZoneID` | — | String | Time zone ID of the Hik Connect for Teams platform. |
| `timeZone` | — | TimeZoneInfo [] | Time zone information. |

#### Response example

```jsonc
{
"data": {
"timeZone": [
{
"id": "19",
"standardName": "Central Asia Standard Time",
"displayName": "(UTC+06:00) Astana",
"bias": -360,
"dst": {
"daylightBias": "-60",
"daylightDate": "0:0:0:0:0",
"standardDate": "0:0:0:0:0",
"enable": 0
}
},
…
{
"id": "1",
"standardName": "Afghanistan Standard Time",
"displayName": "(UTC+04:30) Kabul",
"bias": -270,
"dst": {
"daylightBias": "-60",
"daylightDate": "0:0:0:0:0",
"standardDate": "0:0:0:0:0",
"enable": 0
}
}
],
"systemTimeZoneID": "30"
},
"errorCode": "0"
}
```

