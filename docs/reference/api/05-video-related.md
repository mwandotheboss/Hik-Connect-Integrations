<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.5. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Video-Related Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.5. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/video/v1/recordsettings/get`](#post-api-hccgw-video-v1-recordsettings-get) | Get the recording schedule. |
| POST | [`/api/hccgw/video/v1/live/address/get`](#post-api-hccgw-video-v1-live-address-get) | Get the address of live view or playback. |
| POST | [`/api/hccgw/video/v1/record/element/search`](#post-api-hccgw-video-v1-record-element-search) | Search for playback segments. |
| POST | [`/api/hccgw/video/v1/video/save`](#post-api-hccgw-video-v1-video-save) | Trigger the standard MP4 recording storage function of device, and generate the download URL. |
| POST | [`/api/hccgw/video/v1/video/download/url`](#post-api-hccgw-video-v1-video-download-url) | Get the video upload status and downloading URL. |
| POST | [`/api/hccgw/video/v1/video/device/wakeup`](#post-api-hccgw-video-v1-video-device-wakeup) | Wake up a specified solar-powered camera. |

---

## Recording Schedule and Playback

<a id="post-api-hccgw-video-v1-recordsettings-get"></a>

### POST /api/hccgw/video/v1/recordsettings/get

Get the recording schedule.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/recordsettings/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `cameraID` | Req. | String[] | Body | Camera ID set. |

#### Request example

```json
{
  "cameraId": [
    "2aeec98c14a4427f9ace6c48e91ab4cc"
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
| `recordSetting` | Req. | RecordSetting [] | Recording schedule information. |

#### Response example

```json
{
  "data": {
    "recordSetting": [
      {
        "cameraID": "2aeec98c14a4427f9ace6c48e91ab4cc",
        "enableLocalStorage": 1,
        "localStorage": {
          "scheduleTemplateId": "1",
          "recordingStreamType": 1,
          "postRecordTime": 10,
          "anr": 0,
          "storageTime": 0
        },
        "enableCloudStorage": 0,
        "cloudStorage": {}
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-video-v1-live-address-get"></a>

### POST /api/hccgw/video/v1/live/address/get

Get the address of live view or playback. You need to use JS SDK for live view and playback. 
- India and Russia regions do not support RTMP/HLS protocols.
- When using RTMP/HLS protocols, there are following constraints. ○ Playback is not supported. ○ Stream encryption cannot be enabled. ○ Only H264 video format is supported. ○ During live view via RTMP/HLS, operations such as enabling/disabling audio or switching between main/sub streams require resending the RTMP/HLS request to restart live view.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/live/address/get`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `resourceId` | Req. | String | Camera resource ID, which is CameraInfo obtained from /api/hccgw/resource/v1/ areas/cameras/get. The maximum length is 64. |
| `deviceSerial` | Req. | String | Device serial No. The maximum length is 32. |
| `type` | Req. | String | Type: 1 (live view), 2 (playback from local recording), 3 (playback from cloud storage recording). 2 and 3 are both playback types. |
| `code` | Opt. | String | Password for device recording encryption. The maximum length is 16. The encryption is not supported when protocol is RTMP. |
| `protocol` | Opt. | Integer | Stream protocol: 2-HLS, 3-RTMP, the default is 1. For RTMP/HLS protocols: 1. Playback is not supported. 2. Stream encryption cannot be enabled. 3. Video format is limited to H264. 4. During live view via RTMP/HLS, operations such as enabling/disabling audio or switching between main/sub streams require resending the RTMP/HLS request to restart live view. 5. India and Russia regions do not support RTMP/HLS protocols. |
| `quality` | Opt. | String | Video quality: 1-HD (main bitrate), 2- Fluent (sub-bitrate), the default is 1. |
| `expireTime` | Opt. | Integer | Expiration time, the unit is second; set validity period for RTMP: 30s-720d. |
| `startTime` | Opt. | String | Start time of recording playback from local or cloud storage, e.g., 2019-12-01 00:00:00. |
| `stopTime` | Opt. | String | End time of recording playback from local or cloud storage, e.g., 2019-12-01 00:00:00. |

#### Request example

```json
{
  "deviceSerial": "L45203285",
  "resourceId": "5ce3cebed0e549938c59034edb5fe290",
  "type": "1",
  "protocol": 3,
  "quality": 2,
  "expireTime": 600
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Opt. | Object | Data returned when the request succeeded. |
| `id` | Opt. | String | ID. |
| `url` | Opt. | String | URL. |

#### Response example

```json
{
  "data": {
    "id": "786192075142131712",
    "url": "rtmp://vtmsgpzl.ezvizlife.com:1935/v3/openlive/L26577519_1_2?expire=1733720797&id=786192075142131712&c=047020a3b0&t=c17825ce51d23a7bc172912ac7263b352a9640aa78176ce94f2b13cb4c0b5c52&ev=100"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-video-v1-record-element-search"></a>

### POST /api/hccgw/video/v1/record/element/search

Search for playback segments.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/record/element/search`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageSize` | Req. | Integer | Body | Number of records on each page. |
| `pageIndex` | Req. | Integer | Body | Starts from 1. |
| `cameraId` | Req. | String | Body | Camera resource ID, which is CameraInfo obtained from /api/hccgw/resource/v1/ areas/cameras/get. The maximum length is 64. |
| `filter` | Req. | Object | Body | Search condition. |
| `timeType` | Req. | Integer | Body | 0 (time of client), 1 (time of local device). |
| `beginTime` | Req. | String | Body | Start time, in the format of yyyy-MM-ddTHH:mm:ss +08:00. |
| `endTime` | Req. | String | Body | End time, in the format of yyyy- MM-ddTHH:mm:ss+08:00. |
| `targetType` | Req. | Integer | Body | 0 (local device), 1 (cloud storage). |

#### Request example

```json
{
  "pageSize": 10,
  "pageIndex": 1,
  "cameraId": "35cbe44b091044a0924dcc2036848973",
  "filter": {
    "timeType": 1,
    "beginTime": "2024-11-28T00:00:00+08:00",
    "endTime": "2024-11-28T23:00:00+08:00",
    "targetType": 0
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
| `pageSize` | Opt. | Integer | Number of records on each page. |
| `pageIndex` | Opt. | Integer | The current page. |
| `recordSetting` | Opt. | RecordListInfo [] | Recording schedule information. |

#### Response example

```json
{
  "data": {
    "pageIndex": 1,
    "pageSize": 10,
    "recordList": [
      {
        "beginTime": "2024-11-28T11:39:14+08:00",
        "endTime": "2024-11-28T23:00:00+08:00",
        "targetType": 0
      },
      {
        "beginTime": "2024-11-28T14:17:43+08:00",
        "endTime": "2024-11-28T14:17:53+08:00",
        "targetType": 0
      }
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-video-v1-video-save"></a>

### POST /api/hccgw/video/v1/video/save

Trigger the standard MP4 recording storage function of device, and generate the download URL.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/video/save`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `cameraId` | Req. | String | Body | Camera resource ID, which is the ID in CameraInfo obtained from /api/hccgw/resource/v1/ areas/cameras/get. The maximum length is 64. |
| `beginTime` | Req. | String | Body | Start time, in the format of yyyy-MM-ddTHH:mm:ss +08:00. |
| `voiceSwitch` | Opt. | Integer | Body | Voice switch for video recording: 0 (off), 1 (on), 2 (auto, by default). The switch control is only supported by AAC and G711A audio format. |
| `endTime` | Req. | String | Body | End time, in the format of yyyy- MM-ddTHH:mm:ss+08:00. |

#### Request example

```json
{
  "cameraId": "35cbe44b091044a0924dcc2036848973",
  "beginTime": "2024-11-28T14:15:41+08:00",
  "endTime": "2024-11-28T14:17:43+08:00",
  "voiceSwitch": 2
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |
| `taskId` | Opt. | String | Asynchronous task ID, for getting the recording result. |

#### Response example

```json
{
  "data": {
    "taskId": "550596eee62c42c6a0377fcd65912dc5#780eaa6ce4d64eccbe6c334308c10a36"
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-video-v1-video-download-url"></a>

### POST /api/hccgw/video/v1/video/download/url

Get the video upload status and downloading URL.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/video/download/url`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `taskId` | Req. | String | Body | Asynchronous task ID, obtained from POST /api/hccgw/ video/v1/video/save . |

#### Request example

```json
{
  "taskId": "550596eee62c42c6a0377fcd65912dc5#780eaa6ce4d64eccbe6c334308c10a36"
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
| `status` | Req. | Integer | File status: 0 (uploaded), 1(uploading), 2 (upload failed), 3 (expired), 4 (deleted). |
| `expireTime` | Req. | Long | Expiry time stamp. |
| `urls` | Req. | String[] | Recording URL list. |

#### Response example

```json
{
  "data": {
    "status": 0,
    "expireTime": 1732792813206,
    "urls": [
      "https://sgp-openteam.s3.ap-southeast-1.amazonaws.com/REC_FILES/e04aa691be9349e484edf082c31ff6a8/550596eee62c42c6a0377fcd65912dc5/L45203285-4/780eaa6ce4d64eccbe6c334308c10a36_20241128T141541Z_20241128T141743Z.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=20241128T102013Z&X-Amz-SignedHeaders=host&X-Amz-Expires=3600&X-Amz-Credential=AKIAZGODXVYYLQULDFHU%2F20241128%2Fap-southeast-1%2Fs3%2Faws4_request&X-Amz-Signature=b875bcca42ea74470d4767323f76ffb8131f26fae59c83830b5efb5d9b81fb0c"
    ]
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-video-v1-video-device-wakeup"></a>

### POST /api/hccgw/video/v1/video/device/wakeup

Wake up a specified solar-powered camera.

**Request URL:** `{areaDomain}/api/hccgw/video/v1/video/device/wakeup`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `deviceSerial` | Req. | String | Body | Device serial number. |

#### Request example

```json
{
  "deviceSerial": "L30221228"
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
| `data` | Req. | Boolean | Wakeup result. |

#### Response example

```json
{
  "data": true,
  "errorCode": "0"
}
```

