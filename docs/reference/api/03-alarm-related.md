<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.3. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Alarm-Related Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.3. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/alarm/v1/mq/subscribe`](#post-api-hccgw-alarm-v1-mq-subscribe) | Subscribe to alarm information. |
| POST | [`/api/hccgw/alarm/v1/mq/messages`](#post-api-hccgw-alarm-v1-mq-messages) | Get alarm information. |
| POST | [`/api/hccgw/alarm/v1/mq/messages/complete`](#post-api-hccgw-alarm-v1-mq-messages-complete) | Confirm that alarms are received by specifying the batchId. |
| POST | [`/api/hccgw/alarm/v1/alarmrules/add`](#post-api-hccgw-alarm-v1-alarmrules-add) | Configure alarm rules. |
| POST | [`/api/hccgw/alarm/v1/alarmrules/get`](#post-api-hccgw-alarm-v1-alarmrules-get) | Get the list of alarm rules. |
| POST | [`/api/hccgw/alarm/v1/alarmrules/update`](#post-api-hccgw-alarm-v1-alarmrules-update) | Edit alarm rules. |
| POST | [`/api/hccgw/alarm/v1/alarmpriorities/get`](#post-api-hccgw-alarm-v1-alarmpriorities-get) | Get the alarm priority list. |
| POST | [`/api/hccgw/alarm/v1/receivingschedules/get`](#post-api-hccgw-alarm-v1-receivingschedules-get) | Get the list of alarm arming schedule templates. |
| POST | [`/api/hccgw/alarm/v1/alarmlinkage/add`](#post-api-hccgw-alarm-v1-alarmlinkage-add) | Configure alarm linkage. |
| POST | [`/api/hccgw/alarm/v1/alarmlog`](#post-api-hccgw-alarm-v1-alarmlog) | Get the list of alarm logs. |
| POST | [`/api/hccgw/alarm/v1/voltagesetting/set`](#post-api-hccgw-alarm-v1-voltagesetting-set) | Edit the low battery threshold of solar-powered cameras. |

---

## Alarm Subscription

<a id="post-api-hccgw-alarm-v1-mq-subscribe"></a>

### POST /api/hccgw/alarm/v1/mq/subscribe

Subscribe to alarm information.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/mq/subscribe`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `subscribeType` | Req. | Integer | Body | 0 (cancel subscription), 1 (subscribe). |
| `subscribeMode` | Req. | Integer | Body | 0 (subscribe to all alarm types), 1(subscribe by alarm type). |
| `eventType` | Opt. | Integer[] | Body | Alarm event type. See details in Alarm Type . |

#### Request example

```json
{
  "subscribeType": 1,
  "subscribeMode": 1,
  "eventType": [
    0,
    1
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

<a id="post-api-hccgw-alarm-v1-mq-messages"></a>

### POST /api/hccgw/alarm/v1/mq/messages

Get alarm information.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/mq/messages`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `maxNumberPerTime` | Opt. | Integer | Information volume per request: 100, 200, 300 (default), 400, 500. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-batchId` | Req. | String | ID of information batch processing. |
| `-remainingNumber` | Req. | Long | Total remaining alarms. |
| `-alarmMsg` | — | Object[] | Event information. See AlarmMsg for details. |

#### Response example

```json
{
  "data": {
    "batchId": "0730b5d3664040f33fe8bfd4eb6b886b88f10040e489a0d54c00e41546a6a9b2946cbcd91f0a6eca6ec6cddf4511a78f",
    "remainingNumber": 13445,
    "alarmMsg": [
      {
        "systemId": "f718f3013b5a4fb38e573043afe28683",
        "guid": "18892bc026ddddd",
        "dataRetransmission": 1,
        "msgType": "1",
        "alarmState": "1",
        "pulseAlarm": "false",
        "alarmMainCategory": "alarmCategoryVideo",
        "alarmSubCategory": "alarmSubCategoryCamera",
        "timeInfo": {
          "endTime": "2023-04-13T08:56:55Z",
          "endTimeLocal": "2023-04-13T16:56:55+08:00",
          "startTime": "2023-04-13T08:56:40Z",
          "startTimeLocal": "2023-04-13T16:56:40+08:00"
        },
        "eventSource": {
          "eventType": "100657",
          "sourceID": "780e25f5f72b4592a2e5c2deae38726f",
          "sourceName": "IPCamera 01",
          "sourceType": "camera",
          "areaID": "66669b5dd0024e12b5502623f7dc343a",
          "areaName": "1",
          "deviceInfo": {
            "devID": "38a0c1e93feb4838bcb541cae43d14f6",
            "devName": "G95721825"
          }
        },
        "alarmRule": {
          "id": "1640597519769669632",
          "name": "People Queue Leave",
          "description": ""
        },
        "alarmPriority": {
          "id": "0545620a6ed24fdda0673188e334b561",
          "level": "1",
          "levelName": "1",
          "color": "#F40B0B"
        },
        "markState": "0",
        "affirmedState": "0",
        "linkageTypes": [],
        "linkageConfig": {},
        "vehicleRelatedInfo": {},
        "fileInfo": {
          "fileContent": "1",
          "file": [
            {
              "type": "1",
              "url": "https://example.com/api/lapp/mq/downloadurl?appKey=59eeb3b106b2495da8558dde6ceecd73&fileKey=ISAPI_FILES/AC6513819_1/20251103131626480-AC6513819-1-10000-4$encrypt=2,2025-11-03T20:16:28,f110a631f105aa196e86b71165f140d1",
              "saveState": "0",
              "generationMode": "1",
              "encrypted": "0",
              "extendInfo": {
                "sourceID": "e5614c7e6aae47f9b5c8ef65a3548b01",
                "sourceName": "IPDVRHQ001",
                "sourceType": "1001",
                "captureIndex": 1,
                "humanId": "6652391106",
                "humanName": "Example",
                "similarity": 0.87,
                "fileType": "face",
                "faceLibName": "LYN",
                "faceLibThreshold": 0.8
              }
            }
          ]
        },
        "queueRelatedInfo": {
          "queueInfo": {
            "regionID": "123",
            "regionName": "122-3232",
            "queueThreshold": 15,
            "peopleTargetId": 11,
            "waitTime": 600,
            "startTime": "2023-04-13T19:42:27+08:00",
            "endTime": "2023-04-13T20:42:27+08:00"
          }
        }
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-alarm-v1-mq-messages-complete"></a>

### POST /api/hccgw/alarm/v1/mq/messages/complete

Confirm that alarms are received by specifying the batchId.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/mq/messages/complete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `batchId` | Req. | String | Body | The batchId returned when getting the list of event information. The maximum length is 256. |

#### Request example

```json
{
  "batchId": "5a32fddc6f5c01e067f7abdfe5348a6c98f64d1fe196b9d54c45b01b50a3a7b5946dbcd91f0a6eca6ec6cddf4511a78f"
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

## Alarm Rules

<a id="post-api-hccgw-alarm-v1-alarmrules-add"></a>

### POST /api/hccgw/alarm/v1/alarmrules/add

Configure alarm rules.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/alarmrules/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `alarmrule` | — | Object[] | Body | Information related to alarm rules. |

#### Request example

```json
{
  "alarmRule": [
    {
      "name": "fjx-test",
      "color": "#ff0000",
      "alarmMainCategory": "alarmCategoryVideo",
      "alarmSubCategory": "alarmSubCategoryCamera",
      "description": "fjx-test",
      "enable": 1,
      "priority": {
        "id": "2f87acf0985e431d852bbaed10aba040"
      },
      "notification": {
        "enable": 1,
        "recipients": [
          {
            "userID": "8a7485aa7f209dd5017f2141adff0019",
            "userName": "hccdd2 uat6"
          }
        ]
      },
      "schedule": {
        "type": "1",
        "timeSchedule": {
          "id": "161a03299fd94914b89accdf0844b0e6"
        }
      },
      "ignoreRecurring": {
        "enable": "1",
        "timeValue": "15"
      },
      "eventSource": {
        "sourceType": "camera",
        "eventType": 10102,
        "sourceID": "6a95b98ae34e4eac88f3af8a286bf47c",
        "sourceName": "5546G0_191 Camera 01"
      }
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
| `alarmRule` | Req. | AlarmRuleOperati | on [] Alarm rule information. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "alarmRule": [
      {
        "name": "fjx-test",
        "errorCode": "",
        "id": "1658413372250656768"
      }
    ]
  }
}
```

<a id="post-api-hccgw-alarm-v1-alarmrules-get"></a>

### POST /api/hccgw/alarm/v1/alarmrules/get

Get the list of alarm rules.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/alarmrules/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |
| `filter` | Opt. | Object | Body | Search condition. See details in the filter Object Description below. |

**filter Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `alarmRuleID` | Opt. | String | Body | Alarm rule ID. This search condition is not enabled if this node is empty or null. The maximum length is 64. |
| `alarmRuleName` | Opt. | String | Body | Alarm rule name. Fuzzy search supported. This search condition is not enabled if this node is empty or null. The maximum length is 64. |
| `eventSourceName` | Opt. | String | Body | Alarm source name. Fuzzy search supported. This search condition is not enabled if this node is empty or null. The maximum length is 64. |
| `alarmRuleState` | Opt. | Integer | Body | -1 or empty (all), 0 (normal), 1 (abnormal). The maximum length is 3. |
| `alarmRuleEnable` | Opt. | Integer | Body | -1 or empty (all), 0 (disable), 1 (enable). The maximum length is 3. |
| `eventSource` | Opt. | EventSource [] | Body | Alarm source. Only sourceType and sourceID is required for search. |
| `alarmCategory` | Opt. | AlarmCategor |  | y Body Alarm category. |

#### Request example

```jsonc
{
"pageIndex":"1",
"pageSize":"10",
"filter":{
“alarmRuleID”:””,
“alarmRuleName”:””,
“eventSourceName”:””,
“alarmRuleState”:0,
“alarmRuleEnable”:0,
“alarmCategory”:{
“mainCategory”:””,
“subCategory”:””
},
eventSource:[
{
“sourceID”:””,
“sourceType”:””
}
]
}
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Alarm rule list structure. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `totalCount` | Req. | String | Number of total pages. |
| `pageIndex` | Req. | String | The current page. |
| `pageSize` | Req. | String | Number of records on each page. |
| `alarmRule` | — | AlarmRuleDetail [] | Information related to alarm rules. |

#### Response example

```json
{
  "data": {
    "totalCount": 1,
    "pageIndex": 1,
    "pageSize": 10,
    "alarmRule": [
      {
        "id": "1542072136028524544",
        "name": "Camera 01-Motion Detection",
        "color": "#ff0000",
        "enable": 1,
        "state": "0",
        "alarmMainCategory": "alarmCategoryVideo",
        "alarmSubCategory": "alarmSubCategoryCamera",
        "notification": {
          "enable": 1,
          "recipients": [
            {
              "userID": "8a7489d68161eaf9018161f84bb70004",
              "userName": "abc abc"
            },
            {
              "userID": "8a748b3181a510aa0181a53fef2e1210",
              "userName": "lmk lmk"
            }
          ]
        },
        "schedule": {
          "timeSchedule": {
            "id": "8a748e7681618fea018161f847d70000",
            "name": ""
          },
          "type": "1"
        },
        "priority": {
          "id": "0db8cd1c85324e27a1f36c4f5a66e18",
          "level": "1",
          "levelName": "",
          "color": "#F40B0B"
        },
        "ignoreRecurring": {
          "enable": 0,
          "timeValue": 15
        },
        "eventSource": {
          "eventType": 10002,
          "sourceID": "a1afc31e55af4960900fa6498d67399d",
          "sourceType": "camera",
          "sourceName": "Camera 01"
        }
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-alarm-v1-alarmrules-update"></a>

### POST /api/hccgw/alarm/v1/alarmrules/update

Edit alarm rules.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/alarmrules/update`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `alarmrule` | Req. | Object[] | Body | Information related to alarm rules. |

#### Request example

```json
{
  "alarmRule": [
    {
      "id": "1542072136028524544",
      "name": "Camera 01-Motion Detection",
      "color": "#ff0000",
      "enable": 1,
      "state": "0",
      "alarmMainCategory": "alarmCategoryVideo",
      "alarmSubCategory": "alarmSubCategoryCamera",
      "notification": {
        "enable": 1,
        "recipients": [
          {
            "userID": "8a7489d68161eaf9018161f84bb70004",
            "userName": "abc abc"
          },
          {
            "userID": "8a748b3181a510aa0181a53fef2e1210",
            "userName": "lmk lmk"
          }
        ]
      },
      "schedule": {
        "timeSchedule": {
          "id": "8a748e7681618fea018161f847d70000",
          "name": ""
        },
        "type": "1"
      },
      "priority": {
        "id": "0db8cd1c85324e27a1f36c4f5a66e18",
        "level": "1",
        "levelName": "",
        "color": "#F40B0B"
      },
      "ignoreRecurring": {
        "enable": 0,
        "timeValue": 15
      },
      "eventSource": {
        "eventType": 10002,
        "sourceID": "a1afc31e55af4960900fa6498d67399d",
        "sourceType": "camera",
        "sourceName": "Camera 01"
      }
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
| `alarmRule` | Req. | AlarmRuleOperati | on [] Alarm rule information. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "alarmRule": [
      {
        "name": "fjx-test",
        "id": "1658413372250656768"
      }
    ]
  }
}
```

<a id="post-api-hccgw-alarm-v1-alarmpriorities-get"></a>

### POST /api/hccgw/alarm/v1/alarmpriorities/get

Get the alarm priority list.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/alarmpriorities/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |

#### Request example

```json
{
  "pageIndex": "1",
  "pageSize": "10"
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
| `alarmpriorities` | — | Alarmpriorities [] | Information related to alarm priorities. |

#### Response example

```json
{
  "data": {
    "totalCount": "3",
    "pageIndex": "0",
    "pageSize": "10",
    "alarmpriorities": [
      {
        "id": "0db8cd1c85324e27a1f36c4f5a66e18",
        "level": 1,
        "levelName": "",
        "color": "#F40B0B",
        "audioURL": ""
      },
      {
        "id": "0e17d83ee1b24f239aec7a1a9a69d66",
        "level": 3,
        "levelName": "",
        "color": "#2D8B3D",
        "audioURL": ""
      },
      {
        "id": "0e1f9742db0d48cea90b5c92b73806d",
        "level": 2,
        "levelName": "",
        "color": "#D79931",
        "audioURL": ""
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-alarm-v1-receivingschedules-get"></a>

### POST /api/hccgw/alarm/v1/receivingschedules/get

Get the list of alarm arming schedule templates.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/receivingschedules/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page, which is between 1 and 500. |

#### Request example

```json
{
  "pageIndex": "1",
  "pageSize": "10"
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
| `receivingSchedule` | — | ReceivingSchedule |  |

#### Response example

```json
{
  "data": {
    "totalCount": "3",
    "pageIndex": "1",
    "pageSize": "10",
    "alarmpriorities": [
      {
        "id": "0db8cd1c85324e27a1f36c4f5a66e18",
        "level": 1,
        "levelName": "",
        "color": "#F40B0B",
        "audioURL": ""
      },
      {
        "id": "0e17d83ee1b24f239aec7a1a9a69d66",
        "level": 3,
        "levelName": "",
        "color": "#2D8B3D",
        "audioURL": ""
      },
      {
        "id": "0e1f9742db0d48cea90b5c92b73806d",
        "level": 2,
        "levelName": "",
        "color": "#D79931",
        "audioURL": ""
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-alarm-v1-alarmlinkage-add"></a>

### POST /api/hccgw/alarm/v1/alarmlinkage/add

Configure alarm linkage.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/alarmlinkage/add`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `alarmLinkage` | — | Object[] | Body | Information related to alarm linkage configuration. |

**alarmrule Object Description**

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `alarmRuleID` | Req. | String | Body | Alarm rule ID. The maximum length is 32. |
| `linkageItem` | Opt. | LinkageItem [] | Body | Linkage item name. |

#### Request example

```json
{
  "alarmLinkage": [
    {
      "alarmRuleID": "b9619db8ee50475cbf8c6c89cbfb5dbd",
      "linkageItem": [
        {
          "linkageType": "LinkCamera",
          "linkageConfig": {
            "linkCamera": {
              "preRecordTime": 3,
              "postRecordTime": 15,
              "camera": [
                {
                  "id": "21f84da3f9604a30a3f5b6975fa0f38a",
                  "name": "5546G0_191 Camera 01",
                  "areaID": "450ac442bf4e4daf9f04e1af1bc90be7",
                  "areaName": "_2022-05-07T201804_0"
                }
              ]
            }
          }
        },
        {
          "linkageType": "LinkCapturePicture",
          "linkageConfig": {
            "linkCapturePicture": {
              "captureInterval": 3,
              "captureMode": 2,
              "camera": [
                {
                  "resourceType": "1001",
                  "id": "21f84da3f9604a30a3f5b6975fa0f38a",
                  "name": "5546G0_191 Camera 01",
                  "areaID": "450ac442bf4e4daf9f04e1af1bc90be7",
                  "areaName": "_2022-05-07T201804_0"
                }
              ]
            }
          }
        },
        {
          "linkageType": "LinkAlarmOutput",
          "linkageConfig": {
            "linkAlarmOutput": {
              "autoClose": 0,
              "autoCloseTime": 15,
              "alarmOutput": [
                {
                  "id": "d5418485784b44f79b52e24a64bf2574",
                  "name": "A 2",
                  "areaID": "1b65a68be27d41be9f2ed7ddc7045276",
                  "areaName": "111"
                }
              ]
            }
          }
        },
        {
          "linkageType": "LinkEMail",
          "linkageConfig": {
            "linkEmail": {
              "emailTemplateId": "8a748675809d8e3901809d9c57370000",
              "emailTemplateName": "test22"
            }
          }
        }
      ]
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
| `alarmLinkage` | Req. | AlarmLinkage [] | Alarm linkage rule information. |

#### Response example

```json
{
  "data": {
    "alarmLinkage": [
      {
        "alarmRuleID": "1651173299037802496",
        "itemID": "5BE20D67677647EF8D448E67E4AFB411",
        "linkageType": "LinkCamera",
        "errorCode": "0"
      }
    ]
  },
  "errorCode": "0"
}
```

---

## Alarm Logs

<a id="post-api-hccgw-alarm-v1-alarmlog"></a>

### POST /api/hccgw/alarm/v1/alarmlog

Get the list of alarm logs.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/alarmlog`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageIndex` | Req. | Integer | The current page No., which is equal to or greater than 1. |
| `pageSize` | Req. | Integer | Number of records on each page, which is between 1 and 500. |
| `timeRange` | Req. | Object | Time range parameters of device. The time between the start time and end time should be no more than a day. See TimeRange for details. |
| `areaID` | Opt. | String | Area ID. If this field is absent, it indicates to search for all alarm logs of all areas. |
| `eventTypeList` | Opt. | String[] | See details in Alarm Type . If this node is not configured, all event types will be included. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 5,
  "timeRange": {
    "beginTime": "2023-04-23 00:00:00",
    "endTime": "2023-04-24 00:00:00"
  },
  "areaID": "565623256767",
  "eventTypeList": [
    "10061",
    "10657"
  ]
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned when the request succeeded. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `pageIndex` | Req. | Integer | The current page No. |
| `pageSize` | Req. | Integer | Number of records on the current page. |
| `moreData` | Req. | Integer | Whether it is more than one page: 0- no, 1-yes. |
| `alarmlogList` | Req. | Object [] | Alarm log set. See AlarmMsg for details. |

#### Response example

```json
{
  "data": {
    "pageIndex": 1,
    "pageSize": 1,
    "moreData": 0,
    "alarmLogList": [
      {
        "guid": "9af74b16484d43eaaa64c833c05bcb3a",
        "dataRetransmission": 1,
        "alarmState": "0",
        "pulseAlarm": "0",
        "alarmMainCategory": "alarmCategoryVideo",
        "alarmSubCategory": "alarmCategoryVideo",
        "timeInfo": {
          "startTime": "2023-04-26T04:00:00Z",
          "endTime": "2023-04-26T04:00:15Z"
        },
        "eventSource": {
          "eventType": "100657",
          "sourceID": "a333cd708cd542be975e8f1298cc8aa1",
          "sourceName": "201",
          "sourceType": "camera",
          "areaID": "96c4b7293d4a4a30818c988d1a79b438",
          "areaName": "11",
          "deviceInfo": {
            "devID": "8838bae9a94b4d0591a13bd16bcebe43",
            "devName": "K44201853",
            "devCategory": "2001"
          }
        },
        "alarmRule": {
          "id": "1650433180307689472",
          "name": "201-Leaving Queue Detection",
          "description": ""
        },
        "alarmPriority": {
          "id": "1",
          "level": "1",
          "levelName": "1",
          "color": "#ff1122"
        },
        "markState": "0",
        "affirmedState": "0",
        "fileInfo": {},
        "queueRelatedInfo": {
          "queueInfo": {
            "regionID": "1",
            "peopleTargetId": 3438,
            "waitTime": 310,
            "startTime": "2023-04-21T10:50:25+08:00",
            "endTime": "2023-04-21T10:55:35+08:00",
            "queueThreshold": 15
          }
        }
      }
    ]
  },
  "errorCode": "0"
}
```

---

## Alarm Voltage Setting

<a id="post-api-hccgw-alarm-v1-voltagesetting-set"></a>

### POST /api/hccgw/alarm/v1/voltagesetting/set

Edit the low battery threshold of solar-powered cameras.

**Request URL:** `{areaDomain}/api/hccgw/alarm/v1/voltagesetting/set`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `voltageThreshold` | Req. | Number | Body | Low battery threshold (percentage). Range: [0,100], default: 20. |

#### Request example

```json
{
  "voltageThreshold": 20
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
| `data` | Req. | Boolean | true (edited). |

#### Response example

```json
{
  "data": true,
  "errorCode": "0"
}
```

