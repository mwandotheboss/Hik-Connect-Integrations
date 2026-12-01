<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.8. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Person-Related Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.8. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/person/v1/groups/search`](#post-api-hccgw-person-v1-groups-search) | Get the department (person group) list. |
| POST | [`/api/hccgw/person/v1/groups/add`](#post-api-hccgw-person-v1-groups-add) | Add a department (person group). |
| POST | [`/api/hccgw/person/v1/groups/update`](#post-api-hccgw-person-v1-groups-update) | Edit the department (person group). |
| POST | [`/api/hccgw/person/v1/groups/delete`](#post-api-hccgw-person-v1-groups-delete) | Delete a department (person group). |
| POST | [`/api/hccgw/person/v1/persons/add`](#post-api-hccgw-person-v1-persons-add) | Add a person on the platform. |
| POST | [`/api/hccgw/person/v1/persons/update`](#post-api-hccgw-person-v1-persons-update) | Update person's basic information. |
| POST | [`/api/hccgw/person/v1/persons/photo`](#post-api-hccgw-person-v1-persons-photo) | Update face pictures of persons. |
| POST | [`/api/hccgw/person/v1/persons/fingercollect`](#post-api-hccgw-person-v1-persons-fingercollect) | Collect fingerprints of persons. |
| POST | [`/api/hccgw/person/v1/persons/updatefingers`](#post-api-hccgw-person-v1-persons-updatefingers) | Update fingerprints of persons. |
| POST | [`/api/hccgw/person/v1/persons/cardcollect`](#post-api-hccgw-person-v1-persons-cardcollect) | Collect card information of persons. |
| POST | [`/api/hccgw/person/v1/persons/updatecards`](#post-api-hccgw-person-v1-persons-updatecards) | Update cards information of persons. |
| POST | [`/api/hccgw/person/v1/persons/updatepincode`](#post-api-hccgw-person-v1-persons-updatepincode) | Update PIN code. |
| POST | [`/api/hccgw/person/v1/persons/get`](#post-api-hccgw-person-v1-persons-get) | View the information (face picture, card, fingerprint, etc.) of a single person. |
| POST | [`/api/hccgw/person/v1/persons/delete`](#post-api-hccgw-person-v1-persons-delete) | Delete persons. |
| POST | [`/api/hccgw/person/v1/persons/quick/add`](#post-api-hccgw-person-v1-persons-quick-add) | Add a person quickly, and apply the PIN code and face picture information of the person to the device. |
| POST | [`/api/hccgw/person/v1/persons/list`](#post-api-hccgw-person-v1-persons-list) | Search for person list. |
| POST | [`/api/hccgw/person/v1/persons/qrcode`](#post-api-hccgw-person-v1-persons-qrcode) | Get person's QR code. |

<a id="post-api-hccgw-person-v1-groups-search"></a>

### POST /api/hccgw/person/v1/groups/search

Get the department (person group) list.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/groups/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `parentGroupId` | Opt. | String | Body | Parent node ID. If this parameter is empty, the department in the root directory will be included. |
| `groupName` | Opt. | String | Body | Department name for fuzzy search. The maximum length is 64. |
| `depthTraversal` | Opt. | Bool | Body | Whether to enable deep search: true, false. The default option is false. (True-return including parentGroupId and all sub-nodes, false-including parentGroupId and lower-level sub-nodes, false by default.) |
| `groupIdList` | Opt. | Array[String] | Body | Department ID list. Used for getting department information. (If this parameter exists, parameters above are invalid. Search only by groupId.) |

#### Request example

```json
{
  "parentGroupId": "",
  "groupName": "",
  "depthTraversal": "",
  "groupIdList": [
    "111"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `errorMsg` | Req. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `personGroupList` | Req. | PersonGroup [] | Department list. |

#### Response example

```json
{
  "errorCode": "0",
  "errorMsg": "",
  "data": {
    "personGroupList": [
      {
        "groupId": "",
        "groupName": "",
        "parentId": "",
        "childNodeExist": "",
        "permissionState": "",
        "description": "",
        "areaList": [
          {
            "areaId": ""
          }
        ],
        "groupFullPath": ""
      }
    ]
  }
}
```

<a id="post-api-hccgw-person-v1-groups-add"></a>

### POST /api/hccgw/person/v1/groups/add

Add a department (person group).

**Request URL:** `{areaDomain}/api/hccgw/person/v1/groups/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `description` | Opt. | string | Body | Description. The maximum length is 128. |
| `groupName` | Req. | string | Body | Department name. The maximum length is 64. |
| `areaId` | Opt. | string | Body | Department linked area ID. When this field is absent, the area ID validation will be skipped. The maximum length is 64. |

#### Request example

```json
{
  "description": "Test",
  "groupName": "Financial",
  "areaId": "area-123"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0-succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `groupId` | Req. | string | Department (person group) ID |

#### Response example

```json
{
  "data": {
    "groupId": "feawfeawfewafew"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-person-v1-groups-update"></a>

### POST /api/hccgw/person/v1/groups/update

Edit the department (person group).

**Request URL:** `{areaDomain}/api/hccgw/person/v1/groups/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `description` | Opt. | string | Body | Description. The maximum length is 128. |
| `groupName` | Opt. | string | Body | Department name. The special characters are not allowed. When empty value does not take effect. The maximum length is 64. |
| `areaId` | Opt. | string | Body | Department linked area ID. The maximum length is 64. |
| `parentId` | Opt. | string | Body | Root department ID. If this field is absent, the root department ID will not be edited. |
| `groupId` | Req. | string | Body | Department (person group) ID. |

#### Request example

```json
{
  "groupId": "id_60b55e9e9754",
  "groupName": "name_ef4b007fb389",
  "description": "description_73fa0e48c445",
  "areaId": "areaId_7f0c2e8a08cc",
  "parentId": "parentId_4c601822dfa0"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0-succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-person-v1-groups-delete"></a>

### POST /api/hccgw/person/v1/groups/delete

Delete a department (person group).

**Request URL:** `{areaDomain}/api/hccgw/person/v1/groups/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `groupId` | Req. | string | Body | Department (person group) ID. It cannot be set to the root department ID for deleting all departments (all groups). Only non-root department IDs are valid. |

#### Request example

```json
{
  "groupId": "id_60b55e9e9754"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0-succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-person-v1-persons-add"></a>

### POST /api/hccgw/person/v1/persons/add

Add a person on the platform.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `groupId` | Req. | String | Body | Person group ID. |
| `personCode` | Req. | String | Body | Employee No., 1-16 characters, digits and letters allowed, which should be unique. |
| `firstName` | Req. | String | Body | First name, no more than 255 characters. First name and last name should be no more than 255 characters. |
| `lastName` | Req. | String | Body | Last name, no more than 255 characters. First name and last name should be no more than 255 characters. |
| `gender` | Req. | Integer | Body | 0-female, 1-male, 2-unknown. |
| `phone` | Opt. | String | Body | Phone number, no more than 32 characters. |
| `email` | Opt. | String | Body | Email address, no more than 64 characters. |
| `description` | Opt. | String | Body | Description, no more than 128 characters. |
| `startDate` | Req. | String | Body | Validity period start date, ISO time format, e.g.: 2022-10- 21T11:08:23+08:00. |
| `endDate` | Req. | String | Body | Validity period end date, ISO time format, e.g.: 2023-10- 21T11:08:23+08:00. The year should be no more than 2037. After the validity period, person and person on the device will not be deleted, but authentication via fingerprint, swiping card, PIN code, and face picture are not allowed on the device. |

#### Request example

```json
{
  "groupId": "378117915440051200",
  "firstName": "test",
  "lastName": "",
  "gender": 2,
  "personCode": "odhdf888",
  "phone": "110",
  "email": "test@email.com",
  "description": "",
  "startDate": "2022-02-21T20:12:45+08:00",
  "endDate": "2032-02-21T20:12:45+08:00"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |
| `data` | Opt. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `personId` | Req. | String | Person ID added. |
| `personCode` | Req. | String | Employee No. added. |

#### Response example

```json
{
  "data": {
    "personId": "379224379437087745",
    "personCode": "0dhdf888"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-person-v1-persons-update"></a>

### POST /api/hccgw/person/v1/persons/update

Update person's basic information. If person has been applied to device, the information will be modified on device as well.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `groupId` | Req. | String | Body | Person group ID. |
| `firstName` | Req. | String | Body | First name, no more than 255 characters. First name and last name should be no more than 255 characters. |
| `lastName` | Req. | String | Body | Last name, no more than 255 characters. First name and last name should be no more than 255 characters. |
| `gender` | Req. | Integer | Body | 0-female, 1-male, 2-unknown. |
| `phone` | Opt. | String | Body | Phone number, no more than 32 characters. |
| `email` | Opt. | String | Body | Email address, no more than 64 characters. |
| `description` | Opt. | String | Body | Description, no more than 128 characters. |
| `startDate` | Req. | String | Body | Validity period start date, ISO time format, e.g.: 2022-10- 21T11:08:23+08:00. |
| `endDate` | Req. | String | Body | Validity period end date, ISO time format, e.g.: 2023-10- 21T11:08:23+08:00. The year should be no more than 2037. |
| `personCode` | Req. | String | Body | Employee No., returned after the person is added. If the person is added but not recorded, you can search via POST /api/hccgw/person/v1/ persons/get or POST /api/ hccgw/person/v1/persons/ list . The employee No. cannot be edited. |
| `personId` | Req. | String | Body | Person ID, returned after the person is added. If the person is added but not recorded, search via POST /api/hccgw/ person/v1/persons/list . |

#### Request example

```json
{
  "groupId": "1",
  "firstName": "test1",
  "lastName": "test12",
  "gender": 2,
  "phone": "110",
  "email": "test@email.com",
  "startDate": "2022-02-21T20:12:45+08:00",
  "endDate": "2032-02-21T20:12:45+08:00",
  "personCode": "odhdf888",
  "personId": "399996371484193792"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Error message. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-person-v1-persons-photo"></a>

### POST /api/hccgw/person/v1/persons/photo

Update face pictures of persons. If the person has been applied to the device, the face picture information of the person will be updated.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/photo`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64 characters. |
| `personId` | Req. | String | Body | Person ID. |
| `photoData` | Req. | String | Body | Face picture data encoded by Base 64. The face picture size is not limited. If the picture size exceeds 200K, the picture will be compressed. |

#### Request example

```json
{
  "personId": "381019761745728512",
  "photoData": "ddd"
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

<a id="post-api-hccgw-person-v1-persons-fingercollect"></a>

### POST /api/hccgw/person/v1/persons/fingercollect

Collect fingerprints of persons. The device should support collecting fingerprints and has been added to HCC/HCT beforehand.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/fingercollect`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `deviceSerial` | Req. | String | Body | Collection device serial No. |

#### Request example

```json
{
  "deviceSerial": "378117915440051200"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the Data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `fingerData` | Opt. | String | Fingerprint data. |
| `fingerQuality` | Opt. | Integer | Fingerprint quality. Range of value: [1, 100]. It is used to evaluate finger quality. The higher the value, the more accurate the fingerprint recognition. It is recommended to use the fingerprint of quality above 80. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "fingerData": "aaaa",
    "fingerQuality": 100
  }
}
```

<a id="post-api-hccgw-person-v1-persons-updatefingers"></a>

### POST /api/hccgw/person/v1/persons/updatefingers

Update fingerprints of persons. Fingerprints are collected by device.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/updatefingers`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personId` | Req. | String | Body | Person ID. |
| `fingerList` | Opt. | Object[] | Body | Fingerprint list of person. If this node is not uploaded or set, all fingerprint data of the person will be deleted. Up to 2 fingerprints can be configured for one person. If you need to reserve only one fingerprint of two, you should upload the fingerprint data (id, name, and data) of the fingerprint to be reserved. |

**fingerList Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `id` | Opt. | String | Fingerprint ID. If this node is not uploaded, it means adding the fingerprint by default, otherwise it means editing the fingerprint. |
| `name` | Req. | String | Fingerprint name. It is used to record which finger the fingerprint belongs to. The maximum length is 32. |
| `data` | Req. | String | Fingerprint data (hexadecimal data). The maximum length is 1024. |

#### Request example

```json
{
  "personId": "377140151211762688",
  "fingerList": [
    {
      "data": "90030500A3B1564620B3A616A0A7246092E00000000000397",
      "name": "ssssss"
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the Data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `fingerFailed` | Opt. | FingerFailed | Fingerprint data error list. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "fingerFailed": {
      "personId": "",
      "personName": "",
      "errorCode ": "0",
      " fingerList ": [
        {
          "id": "0",
          "failedName": "0",
          "errorCode": "CCF000000"
        }
      ]
    }
  }
}
```

<a id="post-api-hccgw-person-v1-persons-cardcollect"></a>

### POST /api/hccgw/person/v1/persons/cardcollect

Collect card information of persons. The device should support collecting card information and has been added to HCC/HCT beforehand.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/cardcollect`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `deviceSerial` | Req. | String | Body | Collection device serial No. |

#### Request example

```json
{
  "deviceSerial": "378117915440051200"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the Data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `cardNo` | Opt. | String | The returned card No. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "cardNo": "666"
  }
}
```

<a id="post-api-hccgw-person-v1-persons-updatecards"></a>

### POST /api/hccgw/person/v1/persons/updatecards

Update cards information of persons. The card NO. can be collected by device and cannot be duplicated. If you know the card NO., you can enter it by yourself.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/updatecards`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personId` | Req. | String | Body | Person ID. |
| `cardList` | Opt. | Object[] | Body | Card list of person. If this node is not uploaded or set, all card data of the person will be deleted. Up to 2 cards data can be configured for one person. If you need to reserve only one card of two, you should upload the card data (id and cardNo) of the card to be reserved. |

**cardList Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `id` | Opt. | String | Card ID. If this node is not uploaded, it means adding the card by default, otherwise it means editing the card. After editing, the card No. will change. |
| `cardNo` | Req. | String | Card No., which cannot be duplicated. The maximum length is 20. |

#### Request example

```json
{
  "personId": "378222739150076928",
  "cardList": [
    {
      "cardNo": "892"
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the Data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `cardFailed` | Opt. | CardFailed | Card data error list. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "cardFailed": {
      "personId": "",
      "personName": "",
      "errorCode ": "0",
      "cardList ": [
        {
          "cardId": "0",
          "cardNo": "0",
          "errorCode": "CCF000000"
        }
      ]
    }
  }
}
```

<a id="post-api-hccgw-person-v1-persons-updatepincode"></a>

### POST /api/hccgw/person/v1/persons/updatepincode

Update PIN code. PIN code can be used as password to open a door.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/updatepincode`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personId` | Req. | String | Body | Person ID. |
| `pinCode` | Req. | String | Body | PIN code. If this node is not set, it will be deleted and not be applied to the device. Length range: [4, 8] digits. |

#### Request example

```json
{
  "personId": "395611750566890496",
  "pinCode": "3452"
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

<a id="post-api-hccgw-person-v1-persons-get"></a>

### POST /api/hccgw/person/v1/persons/get

View the information (face picture, card, fingerprint, etc.) of a single person.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `Id` | Req. | String | Body | Person ID. |

#### Request example

```json
{
  "personId": "376748042642236416"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the Data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `personInfo` | Opt. | PersonInfo(1) | Person basic information. |
| `cardList` | Opt. | Card(2) [] | Card information list. |
| `fingerList` | Opt. | Finger(2) [] | Fingerprint information list. |
| `pinCode` | Opt. | String | PIN code. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {}
}
```

<a id="post-api-hccgw-person-v1-persons-delete"></a>

### POST /api/hccgw/person/v1/persons/delete

Delete persons. The persons on the device will also be deleted.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/delete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personId` | Req. | String | Body | Person ID. Multiple person IDs are separated by commas. |

#### Request example

```json
{
  "personId": "376748042642236416"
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

<a id="post-api-hccgw-person-v1-persons-quick-add"></a>

### POST /api/hccgw/person/v1/persons/quick/add

Add a person quickly, and apply the PIN code and face picture information of the person to the device. The card information and fingerprint should be collected beforehand. For now quick applying is not supported.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/quick/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personInfo` | Req. | PersonBaseInf |  | o(2) Body Basic information of the person. |
| `aceessLevelList` | Opt. | String[] | Body | Access level ID list. |
| `pinCode` | Opt. | String | Body | PIN code. Length: [4, 8] digits. |
| `photoData` | Opt. | String | Body | Face picture data encoded by Base 64. The face picture file size is not limited, but if the picture size exceeds 200K, the picture will be compressed. |

**Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `name` | Req. | String | Fingerprint name. The maximum length is 32. |
| `data` | Req. | String | Fingerprint data (hexadecimal data). The maximum length is 1024. |

#### Request example

```json
{
  "personInfo": {
    "groupId": "381019761120777216",
    "firstName": "zmh_145",
    "lastName": "",
    "gender": 1,
    "phone": "1124235678051",
    "email": "zmh13445name78901@lzx.com",
    "startDate": "2023-02-21T20:12:45+08:00",
    "endDate": "2033-02-21T20:12:45+08:00",
    "personCode": "12114785901"
  },
  "pinCode": "33456",
  "photoData": "",
  "aceessLevelList": [
    "395619513653140480"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `personId` | Req. | String | Added person IDs. |
| `accessLevelFailed` | Opt. | Object | Details about access level assigning failure. |
| `pinCodeFailed` | Opt. | CommonFailed | Details about PIN code failure. |
| `photoFailed` | Opt. | CommonFailed | Details about face picture updating failure. |

**accessLevelFailed Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | Integer | Error message. |
| `personAccessLevelFailedList` | Opt. | AccessLevelFailed [] | List of access levels failed to be assigned. If the value of errorCode is not "0", this node will return an empty list. If the value of errorCode is "0", the list will be returned. |

#### Response example

```json
{
  "data": {
    "personId": "379224379437087745"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-person-v1-persons-list"></a>

### POST /api/hccgw/person/v1/persons/list

Search for person list.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/list`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | Page No., which is no less than 1. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 100. |
| `filter` | Opt. | Object[] | Body | Fuzzy search by filter. filter Object Description |
| `name` | Opt. | String | Header | Person's name. |
| `email` | Opt. | String | Body | Person's email. |
| `phone` | Opt. | String | Body | Person's phone No. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 10,
  "filter": {
    "name": "zmh",
    "email": "zmh",
    "phone": "112"
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `data` | Opt. | Object[] | Data returned by the successful request. See details in the Data Object Description below. Data Object Description |
| `personInfo` | Req. | PersonInfo(1) | Basic information of person. |
| `cardList` | Opt. | Card(2) | Card information list. |
| `fingerList` | Opt. | Finger(2) | Fingerprint information list. |
| `pinCode` | Opt. | Object[] | PIN code. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {}
}
```

<a id="post-api-hccgw-person-v1-persons-qrcode"></a>

### POST /api/hccgw/person/v1/persons/qrcode

Get person's QR code. Note There are 2 types of QR codes: dynamic QR code and static QR code.
- The dynamic QR code will expire 60 seconds after the moment it is obtained, or when a new dynamic QR code is obtained and used. It is recommended to call POST /api/hccgw/vims/v1/ tempauth/get every 60 seconds to get a new dynamic QR code and inform the end user of the 60-second validity.
- The static QR code is valid during the whole temporary pass period.
- Users can choose to configure the dynamic or static QR code on the Hik Connect for Teams platform, and the dynamic or static QR code will be returned accordingly.

**Request URL:** `{areaDomain}/api/hccgw/person/v1/persons/qrcode`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `personId` | Req. | String | Body | Person ID. |
| `clientLocalTime` | Req. | String | Body | Local time for the caller, in ISO 8601 standard time format: yyyy-MM-ddTHH:mm:ss +current zone, e.g., 2018-07- 26T15:00:00+08:00. |

#### Request example

```json
{
  " personId ": "xxx",
  "clientLocalTime": "2022-10-20T12:21:30+08:00"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `Message` | Opt. | String | Error message. |
| `Data` | Opt. | Object | Data returned by the successful request. See details in the Data Object Description below. |

**Data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `qrCodeData` | Req. | String | Data encoded by Base64. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    " qrCodeData ": "xxxxxxxxxxxxx"
  }
}
```

