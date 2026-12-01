<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.4. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Message-Related Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.4. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/rawmsg/v1/mq/subscribe`](#post-api-hccgw-rawmsg-v1-mq-subscribe) | Subscribe to messages. |
| POST | [`/api/hccgw/rawmsg/v1/mq/messages`](#post-api-hccgw-rawmsg-v1-mq-messages) | After you subscribe to messages, you can get messages manually from the device. |
| POST | [`/api/hccgw/rawmsg/v1/mq/messages/complete`](#post-api-hccgw-rawmsg-v1-mq-messages-complete) | Confirm that message consuming is finished according to the input batchId. |

---

## Message Subscription and Receiving

<a id="post-api-hccgw-rawmsg-v1-mq-subscribe"></a>

### POST /api/hccgw/rawmsg/v1/mq/subscribe

Subscribe to messages.

**Request URL:** `{areaDomain}/api/hccgw/rawmsg/v1/mq/subscribe`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `subscribeType` | Req. | Integer | Body | 0-cancel subscription, 1- subscribe. The maximum length is 1. |
| `msgType` | Req. | String[] | Body | Event type to subscribe to. If this node is empty, all events will be subscribed by default. Refer to Message Type for details. |

#### Request example

```json
{
  "subscribeType": 1,
  "msgType": [
    "Msg330001",
    "Msg330002"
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

<a id="post-api-hccgw-rawmsg-v1-mq-messages"></a>

### POST /api/hccgw/rawmsg/v1/mq/messages

After you subscribe to messages, you can get messages manually from the device. It is recommended that the interval of getting messages be 500 ms.

**Request URL:** `{areaDomain}/api/hccgw/rawmsg/v1/mq/messages`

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
| `batchId` | Req. | String | Message queue batch processing ID. |
| `event` | — | Event(1) [] | Information related to event messages. |

#### Response example

```json
{
  "data": {
    "batchId": "5823e397664b41e677fab5c4ee6e8c3fc8f60012f480a6c94e40e60501b8b7f59468bcd91f0a6eca6ec6cddf4511a78f",
    "remainingNumber": 0,
    "event": [
      {
        "basicInfo": {
          "occurrenceTime": "2023-05-08 11:15:26",
          "systemId": "855362005e074fbba3f2400d7fba3670",
          "msgType": "Msg330001",
          "resource": {
            "id": "25051e2467f44cf5947493a56921ca4c",
            "name": "111",
            "areaName": "333"
          },
          "device": {
            "id": "0d961d4a05264d4b848522d3414eca3a",
            "name": "K70728087",
            "category": "mobileDevice"
          }
        },
        "data": {
          "vehicleRelatedInfo": {
            "gpsInfo": {
              "ew": "E",
              "lng": "6.943345",
              "ns": "N",
              "lat": "50.331554",
              "direction": 32759,
              "height": 6090,
              "speed": 33333
            },
            "vehicleInfo": {
              "licensePlate": "111",
              "driverName": " ",
              "driverPhone": "",
              "id": "25051e2467f44cf5947493a56921ca4c",
              "speedLimit": 8200000
            }
          }
        }
      },
      {
        "basicInfo": {
          "occurrenceTime": "2023-05-05 11:15:32",
          "systemId": "855362005e074fbba3f2400d7fba3670",
          "msgType": "Msg330502",
          "resource": {
            "id": "25051e2467f44cf5947493a56921ca4c",
            "name": "111",
            "areaName": "333"
          },
          "device": {
            "id": "0d961d4a05264d4b848522d3414eca3a",
            "name": "K70728087",
            "category": "mobileDevice"
          }
        },
        "picture": [],
        "video": [],
        "data": {
          "vehicleRelatedInfo": {
            "gpsInfo": {
              "ew": "E",
              "lng": "6.943345",
              "ns": "N",
              "lat": "50.331551",
              "direction": 32759,
              "height": 6090,
              "speed": 33333
            },
            "vehicleInfo": {
              "licensePlate": "111",
              "driverName": " ",
              "driverPhone": "",
              "id": "25051e2467f44cf5947493a56921ca4c",
              "speedLimit": 8200000
            }
          }
        },
        "uuid": "ba28708fd5664a7281bc764925d68a28",
        "update": false
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-rawmsg-v1-mq-messages-complete"></a>

### POST /api/hccgw/rawmsg/v1/mq/messages/complete

Confirm that message consuming is finished according to the input batchId. Without confirming, you will get the same data continuously. After confirming, you will get the new data.

**Request URL:** `{areaDomain}/api/hccgw/rawmsg/v1/mq/messages/complete`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `batchId` | Req. | String | Body | The returned batchID when getting event messages. The maximum length is 256. |

#### Request example

```json
{
  "batchId": "4075e8d16a4b4ce63dabebcdba3cd37e83b65a13edd5b4d34343ef595ab6b5a7946a86e61d086cc86cc4cfdd4713a58d"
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

