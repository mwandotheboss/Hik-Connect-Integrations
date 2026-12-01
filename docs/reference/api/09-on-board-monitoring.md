<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.9. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# On-Board Monitoring Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.9. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/resource/v1/areas/vehicles/add`](#post-api-hccgw-resource-v1-areas-vehicles-add) | Add vehicle resources. |
| POST | [`/api/hccgw/resource/v1/areas/vehicles/{id}/update`](#post-api-hccgw-resource-v1-areas-vehicles-id-update) | Edit vehicle information. |
| POST | [`/api/hccgw/resource/v1/areas/vehicles/get`](#post-api-hccgw-resource-v1-areas-vehicles-get) | Search for vehicle resources. |
| POST | [`/api/hccgw/resource/v1/picture/uploadparam/get`](#post-api-hccgw-resource-v1-picture-uploadparam-get) | Get the picture upload parameters. |
| POST | [`/api/hccgw/resource/v1/accstatus/search`](#post-api-hccgw-resource-v1-accstatus-search) | Get the vehicle ACC status. |
| POST | [`/api/hccgw/vehicle/v1/driver/batchquery`](#post-api-hccgw-vehicle-v1-driver-batchquery) | Batch search for driver information. |
| POST | [`/api/hccgw/vehicle/v1/driver/add`](#post-api-hccgw-vehicle-v1-driver-add) | Add driver. |
| POST | [`/api/hccgw/vehicle/v1/driver/update`](#post-api-hccgw-vehicle-v1-driver-update) | Edit driver. |
| POST | [`/api/hccgw/vehicle/v1/driver/batchdel`](#post-api-hccgw-vehicle-v1-driver-batchdel) | Batch delete drivers. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/batchquery`](#post-api-hccgw-vehicle-v1-drivergroup-batchquery) | Batch search for driver group information. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/add`](#post-api-hccgw-vehicle-v1-drivergroup-add) | Add driver group. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/update`](#post-api-hccgw-vehicle-v1-drivergroup-update) | Edit driver group. |
| POST | [`/api/hccgw/vehicle/v1/driverGroup/batchdel`](#post-api-hccgw-vehicle-v1-drivergroup-batchdel) | Batch delete driver groups. |
| POST | [`/api/hccgw/vehicle/v1/driverFace/distribution`](#post-api-hccgw-vehicle-v1-driverface-distribution) | Apply driver's face pictures. |
| POST | [`/api/hccgw/vehicle/v1/driverFace/status/query`](#post-api-hccgw-vehicle-v1-driverface-status-query) | Search for the applying status of driver's face picture. |

<a id="post-api-hccgw-resource-v1-areas-vehicles-add"></a>

### POST /api/hccgw/resource/v1/areas/vehicles/add

Add vehicle resources. The free package only supports adding 10 vehicles and 8 camera channels, and some functions are limited. If you want to access more functions, please contact the service provider.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/vehicles/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `areaId` | Req. | String | Body | Area ID. |
| `licensePlateNo` | Req. | String | Body | License plate No. |
| `vehicleType` | Req. | Integer | Body | Vehicle type: 0-others, 1-car, 2- truck, 3-bus. |
| `driverFirstName` | Opt. | String | Body | Driver's first name. |
| `driverLastName` | Opt. | String | Body | Driver's last name. |
| `driverPhoneNo` | Opt. | String | Body | Driver's phone No. |
| `pictureKey` | Opt. | String | Body | Key of the vehicle picture. |
| `deviceSerial` | Opt. | String | Body | Linked device serial No. |
| `extend` | Opt. | String | Body | Annotations. |

#### Request example

```json
{
  "areaId": "2aeec98c14a4427f9ace6c48e91ab4cc",
  "licensePlateNo": "ADDDEEE",
  "driverFirstName": "san",
  "driverLastName": "zhang",
  "driverPhoneNo": "18611119999",
  "pictureKey": "",
  "deviceSerial": "J091122",
  "vehicleType": 1,
  "extend": "this is a demo car"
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
| `id` | Req. | String | Vehicle ID. |

#### Response example

```json
{
  "data": {
    "id": "2aeec98c14a4427f9ace6c48e91ab4cc"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-areas-vehicles-id-update"></a>

### POST /api/hccgw/resource/v1/areas/vehicles/{id}/update

Edit vehicle information.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/vehicles/{id}/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `licensePlateNo` | Req. | String | Body | License plate No. |
| `vehicleType` | Req. | String | Body | Vehicle type: 0-others, 1-car, 2- truck, 3-bus. |
| `driverFirstName` | Opt. | String | Body | Driver's first name. |
| `driverLastName` | Opt. | String | Body | Driver's last name. |
| `driverPhoneNo` | Opt. | String | Body | Driver's phone No. |
| `pictureKey` | Opt. | String | Body | Key of the vehicle picture. |
| `deviceSerial` | Opt. | String | Body | Linked device serial No. |
| `extend` | Opt. | String | Body | Annotations. |

#### Request example

```json
{
  "licensePlateNo": "ADDDEEE",
  "driverFirstName": "san",
  "driverLastName": "zhang",
  "driverPhoneNo": "18611119999",
  "pictureKey": "",
  "deviceSerial": "J091122",
  "vehicleType": 1,
  "extend": "this is a demo car"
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

<a id="post-api-hccgw-resource-v1-areas-vehicles-get"></a>

### POST /api/hccgw/resource/v1/areas/vehicles/get

Search for vehicle resources.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/areas/vehicles/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Opt. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `areaID` | Opt. | String | Area ID. |
| `includeSubArea` | Opt. | String | Whether to include vehicles in the lower-level areas: 0-no, 1-yes. |
| `vehicleID` | Opt. | String[] | Vehicle ID. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 10,
  "filter": {
    "areaID": "-1",
    "includeSubArea": "1",
    "vehicleID": []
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
| `totalCount` | Req. | Integer | Total searched vehicles. |
| `pageIndex` | Req. | Integer | Page index. |
| `pageSize` | Req. | Integer | Number of records on each page, which is between 1 and 500. |
| `vehicle` | Req. | VehicleInfo(1) [] | Vehicle-related information. |

#### Response example

```jsonc
{
"data": {
"totalCount": 85,
"pageIndex": 1,
"pageSize": 2,
"vehicle": [
{
"id": "ab51324d3c224335aa90b5036f1a2527",
"name": "test222",
"abilitySet": "",
"online": "1",
"area": {},
"device": {
"devInfo": {
"id": "2a19980bbd414a029f57b752ca675b95",
"category": "0",
"serialNo": "G02907733",
"streamSecretKey": ""
},
"channelInfo": {}
},
"vehicleInfo": {
"licensePlateNo": "test222",
"vehicleType": 0,
"driverFirstName": "first name",
"driverLastName": "last name",
"driverPhoneNo": "1232312",
"pictureUrl": "http://10.19.215.172:31677/hcc-dev-2/msvehicle/images/f718f3013b5a4fb38e573043afe28683/2022-11-24/39c764aa5acd49a385222f479b34ddc6.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=minio123%2F20221128%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20221128T034040Z&X-Amz-Expires=86400&X-Amz-SignedHeaders=host&X-Amz-Signature=330cc2959ec24a347beed7df4f42fbb49854f534d2646e0c30cdfb7422aa3377",
"extend": ""
}
},
{
"id": "2ab33fd299124cf8911cc0d5be679e59",
"name": "yyyy",
"abilitySet": "",
"online": "0",
"area": {},
"device": {
"devInfo": {
"id": "",
"category": "0",
"serialNo": "",
"streamSecretKey": ""
},
"channelInfo": {}
},
"vehicleInfo": {
"licensePlateNo": "yyyy",
"vehicleType": 0,
"driverFirstName": "",
"driverLastName": "",
"driverPhoneNo": "",
"pictureUrl": "",
"extend": ""
}
}
]

```

<a id="post-api-hccgw-resource-v1-picture-uploadparam-get"></a>

### POST /api/hccgw/resource/v1/picture/uploadparam/get

Get the picture upload parameters.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/picture/uploadparam/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `format` | Req. | String | Body | Picture format. Currently only JPG format is supported. |

#### Request example

```json
{
  "format": "jpg"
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
| `key` | Req. | String | Key of the vehicle picture. |
| `url` | Req. | String | Vehicle picture URL, used for picture upload (valid for 15 minutes). |

#### Response example

```json
{
  "data": {
    "key": "msvehicle/images/f718f3013b5a4fb38e573043afe28683/2022-11-28/e39da74daa66463f8227960707fca60c.jpg",
    "url": "http://10.19.215.172:31677/hcc-dev-2/msvehicle/images/f718f3013b5a4fb38e573043afe28683/2022-11-28/e39da74daa66463f8227960707fca60c.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=minio123%2F20221128%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Date=20221128T025154Z&X-Amz-Expires=86400&X-Amz-SignedHeaders=host&X-Amz-Signature=b9d0e9b4b0aa27e3763582f5bb90956146645deacaa9ce06bee11caac5edbbf2"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-resource-v1-accstatus-search"></a>

### POST /api/hccgw/resource/v1/accstatus/search

Get the vehicle ACC status. It is recommended to call this API no more frequent than every other minute.

**Request URL:** `{areaDomain}/api/hccgw/resource/v1/accstatus/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. deviceSerials Req./Opt. String Body Set of on-board device serial No.s connected by comma. Either deviceSerials or vehicleIds is required. If both are configured, vehicleIds shall prevail. vehicleIds Req./Opt. String Body Set of vehicle IDs connected by comma. Either deviceSerials or vehicleIds is required. If both are configured, vehicleIds shall prevail. |

#### Request example

```json
{
  "vehicleIds": "0005c11ef9a64f6d9932e881bdea93d4, 0005c11ef9a64f6d9932e881bdea93d5,0005c11ef9a64f6d9932e881bdea93d6"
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
| `accStatusInfos` | Req. | [] | Returned array. See details in the following accStatusInfos object. |

**accStatusInfos Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `idOrDeviceSerial` | Req. | String | Vehicle ID or serial No., depending on the request resource type. |
| `accStatus` | Req. | Integer | ACC status: -1 (unknown: no information uploaded by device), 0 (ACC off), 1 (ACC on). |

#### Response example

```json
{
  "data": {
    "accStatusInfos": [
      {
        "idOrDeviceSerial": "0005c11ef9a64f6d9932e881bdea93d4",
        "accStatus": 0
      },
      {
        "idOrDeviceSerial": "0005c11ef9a64f6d9932e881bdea93d5",
        "accStatus": 1
      },
      {
        "idOrDeviceSerial": "0005c11ef9a64f6d9932e881bdea93d6",
        "accStatus": -1
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-driver-batchquery"></a>

### POST /api/hccgw/vehicle/v1/driver/batchquery

Batch search for driver information.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driver/batchquery`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `groupId` | Opt. | String | Body | Driver group ID. |
| `driverIds` | Opt. | Array&lt;String> | Body | Driver ID set. |
| `distributionStatus` | Opt. | Integer | Body | Applying status: null or -1 (all), 0 (not applied), 1 (applying), 2 (applied), 3 (applying failed). |
| `fuzzySearch` | Opt. | String | Body | Fuzzy search by driver's name/ |
| `No.` | — | license |  | plate No. |
| `relatedVehicle` | Opt. | Integer | Body | Whether to link with vehicle: null or -1 (all), 1 (not link), 2 (link). |
| `pageIndex` | Req. | Integer | Body | The current page, which starts from 1. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, [1, 500]. |

#### Request example

```json
{
  "groupId": "",
  "driverIds": [
    "521728422020533248"
  ],
  "distributionStatus": -1,
  "fuzzySearch": "",
  "relatedVehicle": -1,
  "pageIndex": 1,
  "pageSize": 10
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |
| `drivers` | Opt. | DriverInfo | (2) Driver information set. |

#### Response example

```jsonc
{
"data": {
"drivers": [
{
"driverGroupId": "xxxxxx"driverGroupName": "xxxxxx","driverId": "xxxxxx","facepicUrl": "xxxxxx","driverName": "xxxxxx","driverCode": "xxxxxx","gender": "0","phone": " xxxxxx","email": " xxxxxx","description": "xxxxxx","distributionStatus": 0,"distributionInfo": {"errorInfo": []},"relatedVehicles": [{"plateLicense": "xxxxxx","vehicleId": "xxxxxx","deviceSerial": "xxxxxx"}],"driverLicenseInfo": {"validTime": "","licenseNo": "xxxxxx","imageUrl": "xxxxxx"}}]},"errorCode": "0"}
```

<a id="post-api-hccgw-vehicle-v1-driver-add"></a>

### POST /api/hccgw/vehicle/v1/driver/add

Add driver.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driver/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. firstName Req./Opt. String Body First name. Either firstName or lastName should be configured. lastName Req./Opt. String Body Last name. Either firstName or lastName should be configured. |
| `driverCode` | Req. | String | Body | Driver code. |
| `gender` | Req. | Integer | Body | 0 (unknown), 1 (male), 2 (female). |
| `groupId` | Req. | String | Body | Linked driver group ID. |
| `phone` | Req. | String | Body | Phone No. |
| `email` | Req. | String | Body | Email. |
| `description` | Req. | String | Body | Description. |
| `relateVehicleIds` | Req. | Array&lt;String> | Body | ID set of linked vehicles. Up to 100 items are allowed. |
| `driverLicenseInfo` | Req. | DriverLicenseA |  | ddInfo Body Driving license information. |
| `photoData` | Req. | String | Body | Driver's profile picture data, encoded by Base64, max. size: 5 MB. |

#### Request example

```jsonc
{
"firstName": "xxxxxx",
"lastName": "xxxxxx",
"driverCode": "xxxxxx",
"groupId": " xxxxxx",
"gender": 0,
"phone": "xxxxxx",
"email": "xxxxxx",
"description": "xxxxxx",
"relateVehicleIds": ["xxxxxx"],
"driverLicenseInfo": {
"licenseNo": "xxxxxx",
"validTime": "xxxxxx",
"imageData": "xxxxxx},"photoData":"xxxxxx"}Response ParametersParameter Req. or Opt. Data Type DescriptionerrorCode Req. String Response status or error code: 0-succeeded, other codes-failed (referto Status and Error Code for details).Each code can contain up to 32characters.Message Opt. String Error message.data Opt. Object[] Data returned by the successfulrequest. See details in the data ObjectDescription below.driverId Opt. String Driver ID.Response Example{"data": {" driverId":"xxxxxx"},"errorCode": "0"}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |
| `driverId` | Opt. | String | Driver ID. |

#### Response example

```json
{
  "data": {
    " driverId": "xxxxxx"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-driver-update"></a>

### POST /api/hccgw/vehicle/v1/driver/update

Edit driver.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driver/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `driverId` | Req. | String | Body | Driver ID. |
| `firstName` | Req. | String | Body | First name. Either firstName or lastName should be configured. |
| `lastName` | Req. | String | Body | Last name. Either firstName or lastName should be configured. |
| `driverCode` | Req. | String | Body | Driver code. |
| `gender` | Req. | Integer | Body | 0 (unknown), 1 (male), 2 (female). |
| `groupId` | Req. | String | Body | Linked driver group ID. |
| `phone` | Req. | String | Body | Phone No. |
| `email` | Req. | String | Body | Email. |
| `description` | Req. | String | Body | Description. |
| `relateVehicleIds` | Req. | Array&lt;String> | Body | ID set of linked vehicles. Up to 100 items are allowed. |
| `driverLicenseInfo` | Req. | DriverLicenseA |  | ddInfo Body Driving license information. |
| `photoData` | Req. | String | Body | Driver's profile picture data, encoded by Base64, max. size: 5 MB. |

#### Request example

```jsonc
{
"driverId": "xxxxxx",
"firstName": "xxxxxx",
"lastName": "xxxxxx",
"driverCode": "xxxxxx",
"groupId": "xxxxxx",
"gender": 0,
"phone": "xxxxxx",
"email": "xxxxxx",
"description": "xxxxxx",
"relateVehicleIds": ["xxxxxx"],
"driverLicenseInfo": {
"licenseNo": "xxxxxx",
"validTime": "xxxxxx",
"imageData": "xxxxxx}}Response ParametersParameter Req. or Opt. Data Type DescriptionerrorCode Req. String Response status or error code: 0-succeeded, other codes-failed (referto Status and Error Code for details).Each code can contain up to 32characters.Message Opt. String Error message.Response Example{"errorCode": "0"}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-driver-batchdel"></a>

### POST /api/hccgw/vehicle/v1/driver/batchdel

Batch delete drivers.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driver/batchdel`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `driverIdList` | Req. | Array&lt;String> | Body | Driver ID set. |

#### Request example

```json
{
  "driverIdList": [
    "xxxxxx"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-drivergroup-batchquery"></a>

### POST /api/hccgw/vehicle/v1/driverGroup/batchquery

Batch search for driver group information.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driverGroup/batchquery`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `driverGroupIdList` | Opt. | Array&lt;String> | Body | Driver group No. set. All will be included when this field is null. |

#### Request example

```json
{
  "driverGroupIdList": [
    "xxxxxx"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. DriverGroupInfo[] Opt. DriverGroupInfo Driver group information. |

#### Response example

```jsonc
{
"data": [
{
"groupId": "xxxxxx"
"groupName": "xxxxxx",
"areaId": "xxxxxx",
"areaName": "xxxxxx",
"peopleCount": 1
}
],
"errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-drivergroup-add"></a>

### POST /api/hccgw/vehicle/v1/driverGroup/add

Add driver group.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driverGroup/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. driverGroupN ame Req./Opt. String Body Driver group name, which should be unique. |
| `relatedAreaId` | Req. | String | Body | Linked area ID. |

#### Request example

```json
{
  "driverGroupName": "xxxxxx",
  "relatedAreaId": "xxxxxx"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |
| `id` | Opt. | String | Driver group ID. |

#### Response example

```json
{
  "data": {
    "id": "xxxxxx"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-drivergroup-update"></a>

### POST /api/hccgw/vehicle/v1/driverGroup/update

Edit driver group.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driverGroup/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `id` | Req. | String | Body | Driver group ID. |
| `driverGroupName` | Req. | String | Body | Driver group name. |
| `relatedAreaId` | Req. | String | Body | Linked area ID. |

#### Request example

```json
{
  "id": "xxxxxx",
  "driverGroupName": "xxxxxx",
  "relatedAreaId": "xxxxxx"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-drivergroup-batchdel"></a>

### POST /api/hccgw/vehicle/v1/driverGroup/batchdel

Batch delete driver groups.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driverGroup/batchdel`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `driverGroupIdList` | Req. | Array&lt;String> | Body | Driver group ID. set. |

#### Request example

```json
{
  "driverGroupIdList": [
    "xxxxxx"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-driverface-distribution"></a>

### POST /api/hccgw/vehicle/v1/driverFace/distribution

Apply driver's face pictures. The face picture applying process is asynchronous. If no task GUID is returned from the response message, see whether the applying succeeded according to the error code and error information; if the task GUID is returned, use the GUID to call the API of searching for face picture applying status and get the result in 1or 2 seconds.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driverFace/distribution`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `driverIds` | Req. | Array&lt;String> | Body | Driver ID set. |

#### Request example

```json
{
  "driverIds": [
    "xxxxxx"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |
| `GUID` | Opt. | String | Applying task ID, used for searching for applying status. |

#### Response example

```json
{
  "data": {
    "guid": "xxxxxx"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-vehicle-v1-driverface-status-query"></a>

### POST /api/hccgw/vehicle/v1/driverFace/status/query

Search for the applying status of driver's face picture.

**Request URL:** `{areaDomain}/api/hccgw/vehicle/v1/driverFace/status/query`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `guid` | Req. | String | Body | Applying task GUID. |

#### Request example

```json
{
  "guid": "xxxxxx"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the data Object Description below. |
| `totalCount` | Opt. | Integer | Total number of tasks. |
| `successCount` | Opt. | Integer | Number of successful tasks. |
| `distributionFailedStatus` | Opt. | DriverDistribution | Fail Set of failed tasks. |

#### Response example

```json
{
  "data": {
    "totalCount": 2,
    "successCount": 2,
    "distributionFailedStatus": [
      {
        "driverId": "xxxxxx",
        "driverName": "xxxxxx",
        "licensePlate": "xxxxxx",
        "errorCode": "xxxxxx",
        "message": "xxxxxx",
        "deviceSerial": "xxxxxx"
      }
    ]
  },
  "errorCode": "0"
}
```

