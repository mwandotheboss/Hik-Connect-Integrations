<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.15. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Access Level Related

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.15. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/acspm/v1/template/list`](#post-api-hccgw-acspm-v1-template-list) | Get the schedule template list. |
| POST | [`/api/hccgw/acspm/v1/access/level/add`](#post-api-hccgw-acspm-v1-access-level-add) | Add an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/update`](#post-api-hccgw-acspm-v1-access-level-update) | Edit the access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/{id}/delete`](#post-api-hccgw-acspm-v1-access-level-id-delete) | Delete an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/{id}/res/add`](#post-api-hccgw-acspm-v1-access-level-id-res-add) | Add resources to an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/{id}/res/delete`](#post-api-hccgw-acspm-v1-access-level-id-res-delete) | Delete resources from an access level. |
| POST | [`/api/hccgw/acspm/v1/access/level/delete`](#post-api-hccgw-acspm-v1-access-level-delete) | Batch delete access levels. |

<a id="post-api-hccgw-acspm-v1-template-list"></a>

### POST /api/hccgw/acspm/v1/template/list

Get the schedule template list.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/template/list`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |
| `X-TenantId` | Req. | String | Tenant ID, up to 64 characters are allowed. |
| `X-UserId` | Req. | String | User ID, up to 64 characters are allowed. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageIndex` | Opt. | Integer | Page number, default value: 1. |
| `pageSize` | Opt. | Integer | Number of records on each page. It defaults to return all results when the field is empty or the input is invalid. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 20
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-templateResponse` | Req. | Object | Schedule template response content. |
| `--pageIndex` | Req. | Integer | Page number, starting from 1. |
| `--pageSize` | Req. | Integer | Number of records on each page. |
| `--totalNum` | Req. | Integer | Total number of results. |
| `--templateList` | Req. | Object[] | Schedule template list. |
| `---id` | Req. | String | Schedule template ID. |
| `---name` | Req. | String | Schedule template name. |
| `---remark` | Req. | String | Remark. |
| `---weekSchedule` | Req. | Object | Weekly schedule information. |
| `----timeSettingList` | Req. | Object[] | Time setting list. |
| `-----dayIndex` | Req. | Integer | Day of the week: 0-Sunday, 1- Monday... 6-Saturday. |
| `-----timeSpanList` | Req. | Object[] | Time schedule list. |
| `------beginTime` | Req. | String | Start time. |
| `------endTime` | Req. | String | End time. |
| `---holidayScheduleList` | Req. | Object[] | Holiday schedule information. |
| `----id` | Req. | String | Holiday schedule ID. |
| `----name` | Req. | String | Holiday schedule name. |
| `----timeSpanList` | Req. | Object[] | Time schedule list. |
| `-----beginTime` | Req. | String | Start time. |
| `-----endTime` | Req. | String | End time. |

#### Response example

```json
{
  "errorCode": "0",
  "message": "Ok",
  "data": {
    "templateResponse": {
      "pageIndex": 1,
      "pageSize": 20,
      "totalNum": 2,
      "templateList": [
        {
          "id": "645993118512059392",
          "name": "schedule01",
          "remark": "",
          "weekSchedule": {
            "timeSettingList": [
              {
                "dayIndex": 1,
                "timeSpanList": [
                  {
                    "beginTime": "03:00:00",
                    "endTime": "18:30:00"
                  }
                ]
              },
              {
                "dayIndex": 2,
                "timeSpanList": [
                  {
                    "beginTime": "03:00:00",
                    "endTime": "06:00:00"
                  }
                ]
              },
              {
                "dayIndex": 3,
                "timeSpanList": [
                  {
                    "beginTime": "03:00:00",
                    "endTime": "07:00:00"
                  },
                  {
                    "beginTime": "10:00:00",
                    "endTime": "11:30:00"
                  }
                ]
              },
              {
                "dayIndex": 4,
                "timeSpanList": [
                  {
                    "beginTime": "05:00:00",
                    "endTime": "16:30:00"
                  }
                ]
              },
              {
                "dayIndex": 5,
                "timeSpanList": [
                  {
                    "beginTime": "05:00:00",
                    "endTime": "16:30:00"
                  }
                ]
              },
              {
                "dayIndex": 6,
                "timeSpanList": [
                  {
                    "beginTime": "09:00:00",
                    "endTime": "12:30:00"
                  }
                ]
              },
              {
                "dayIndex": 0,
                "timeSpanList": [
                  {
                    "beginTime": "09:30:00",
                    "endTime": "12:00:00"
                  }
                ]
              }
            ]
          },
          "holidayScheduleList": [
            {
              "id": "132",
              "name": "Holiday01",
              "timeSpanList": [
                {
                  "beginTime": "05:00:00",
                  "endTime": "20:00:00"
                }
              ]
            }
          ]
        }
      ]
    }
  }
}
```

<a id="post-api-hccgw-acspm-v1-access-level-add"></a>

### POST /api/hccgw/acspm/v1/access/level/add

Add an access level.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/access/level/add`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `accessLevel` | Req. | Object | Access level information. |
| `-name` | Req. | String | Access level name, up to 64 characters are allowed. |
| `-remark` | Opt. | String | Remark information, up to 128 characters are allowed. |
| `-timeSchedule` | Req. | Object | Schedule template information. |
| `--id` | Req. | String | Schedule template ID, up to 18 characters are allowed. |
| `-associateResList` | Req. | Object[] | Information about resources linked to the access level. |
| `--id` | Req. | String | Linked resource ID, up to 64 characters are allowed. |

#### Request example

```json
{
  "accessLevel": {
    "name": "access_level_001",
    "remark": "access_level_001",
    "timeSchedule": {
      "id": "area_001"
    },
    "associateResList": [
      {
        "id": "res_001"
      },
      {
        "id": "res_002"
      }
    ]
  }
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-accessLevel` | Req. | Object | Access level information. |
| `--id` | Req. | String | Access level ID. |
| `--name` | Req. | String | Access level name. |
| `--remark` | Req. | String | Remark. |
| `--areaInfo` | Req. | String | Area information. |
| `---id` | Req. | String | Area ID. |
| `---name` | Req. | String | Area name. |
| `--timeSchedule` | Req. | Object | Schedule template information. |
| `---id` | Req. | String | Schedule template ID. |
| `---name` | Req. | String | Schedule template name. |
| `--associateResList` | Req. | Object[] | Linked resource list. |
| `---id` | Req. | String | Linked resource ID. |
| `---name` | Req. | String | Linked resource name. |

#### Response example

```json
{
  "data": {
    "accessLevel": {
      "id": "access_level_001",
      "name": "access_level_001",
      "remark": "access_level_001",
      "usageType": 1,
      "areaInfo": {
        "id": "area_001",
        "name": "area_001"
      },
      "timeSchedule": {
        "id": "area_001",
        "name": "area_001"
      },
      "associateResList": [
        {
          "id": "res_001",
          "name": "res_001",
          "type": 1
        },
        {
          "id": "res_002",
          "name": "res_002",
          "type": 1
        }
      ]
    }
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-acspm-v1-access-level-update"></a>

### POST /api/hccgw/acspm/v1/access/level/update

Edit the access level. 
- Always include full message details when editing an access level. For example, if an access level has linked 10 resources and only its name is edited, the information about linked 10 resources must also be included in the request.
- Submitting an empty resource list will result in the access level being deleted.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/access/level/update`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `accessLevel` | Req. | Object | Access level information. |
| `-id` | Req. | String | Access level ID. |
| `-name` | Opt. | String | Access level name, up to 64 characters are allowed. |
| `-remark` | Opt. | String | Remark information, up to 128 characters are allowed. |
| `-timeSchedule` | Req. | Object | Schedule template information. |
| `--id` | Req. | String | Schedule template ID. |
| `-associateResList` | Req. | Object[] | Linked resource list. |
| `--id` | Req. | String | Linked resource ID. |

#### Request example

```json
{
  "accessLevel": {
    "id": "643163170894158848",
    "name": "3456789",
    "remark": "",
    "timeSchedule": {
      "id": "1"
    },
    "associateResList": [
      {
        "id": "58077d70228446ddb23e143d202254c5"
      }
    ]
  }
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
  "errorCode": "0",
  "message": "OK"
}
```

<a id="post-api-hccgw-acspm-v1-access-level-id-delete"></a>

### POST /api/hccgw/acspm/v1/access/level/{id}/delete

Delete an access level.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/access/level/{id}/delete`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |

#### Response example

```json
{
  "errorCode": "0",
  "message": "Ok"
}
```

<a id="post-api-hccgw-acspm-v1-access-level-id-res-add"></a>

### POST /api/hccgw/acspm/v1/access/level/{id}/res/add

Add resources to an access level.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/access/level/{id}/res/add`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `associateResList` | Req. | Object[] | List of resource to link. |
| `-id` | Req. | String | ID of resource to link. |

#### Request example

```json
{
  "associateResList": [
    {
      "id": "res_001"
    },
    {
      "id": "res_002"
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-resFailedList` | Req. | Object[] | Failed resource list. |
| `--id` | Req. | string | Failed resource ID. |
| `--name` | Req. | string | Failed resource name. |
| `--errorCode` | Req. | string | Error code of failed adding. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "resFailedList": [
      {
        "id": "res_001",
        "name": "res_001",
        "errorCode": "LAP000100"
      }
    ]
  }
}
```

<a id="post-api-hccgw-acspm-v1-access-level-id-res-delete"></a>

### POST /api/hccgw/acspm/v1/access/level/{id}/res/delete

Delete resources from an access level. 
- If all resources under an access level are deleted, the access level will be deleted automatically as well.
- Submitting an empty resource list in the request will not delete any resources. If the resources do not exist, a successful API calling will have no effect.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/access/level/{id}/res/delete`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `associateResList` | Req. | Object[] | List of linked resources to delete. |
| `-id` | Req. | String | Linked resources to delete. |

#### Request example

```json
{
  "associateResList": [
    {
      "id": "res_001"
    },
    {
      "id": "res_002"
    }
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-resFailedList` | Req. | Object[] | Failed resource list. |
| `--id` | Req. | String | Failed resource ID |
| `--name` | Req. | String | Failed resource name. |
| `--errorCode` | Req. | String | Error code of failed deletion. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "resFailedList": [
      {
        "id": "res_001",
        "name": "res_001",
        "errorCode": "LAP000100"
      }
    ]
  }
}
```

<a id="post-api-hccgw-acspm-v1-access-level-delete"></a>

### POST /api/hccgw/acspm/v1/access/level/delete

Batch delete access levels. 
- If the access level ID list in the request contains non-existent or deleted access level IDs, the API call result remains unaffected.
- If the field accessLevelIdList is absent or empty, all levels will be deleted.

**Request URL:** `{areaDomain}/api/hccgw/acspm/v1/access/level/delete`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | Token. The maximum length is 64. |
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `accessLevelIdList` | Req. | String[] | List of access levels to be delete. |

#### Request example

```json
{
  "accessLevelIdList": [
    "access_level_001",
    "access_level_002"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `message` | Opt. | String | Status or error description. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-accessLevelFailedList` | Req. | Object[] | Failed access level list. |
| `--id` | Req. | string | Failed access level ID. |
| `--name` | Req. | string | Failed access level name. |
| `--errorCode` | Req. | string | Error code of failed deletion. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "accessLevelFailedList": [
      {
        "id": "res_001",
        "name": "res_001",
        "errorCode": "LAP000100"
      }
    ]
  }
}
```

#### Notes

- If this field is empty, all access levels will be deleted.

