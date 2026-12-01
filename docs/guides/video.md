# Video: live view, playback and clip export

HCT offers several ways to get video into your application. Which one to use depends on where it plays.

| Where video plays | Use | Guide |
|---|---|---|
| Web browser | `live/address/get` + **JS SDK** (plug-in free), or an HLS/RTMP URL in a standard player | This page |
| Android / iOS app (native) | **HPNetSDK** (live view, playback, two-way audio, local record, download) | [Mobile SDKs](../mobile/README.md) |
| Server-side archive or evidence export | `video/save` → `video/download/url` (MP4) | This page |
| Still images | `device/capturePic`, `areas/cameras/thumbnail/get` | [Devices](devices-and-resources.md) |

Reference: [Video APIs](../reference/api/05-video-related.md)

> **Region support:** plug-in-free video is supported in Singapore, North America, South America and Europe, but not India or Russia. RTMP and HLS are not available in India or Russia.

## Live view and playback URL

```json
POST /api/hccgw/video/v1/live/address/get
{
  "resourceId": "5ce3cebed0e549938c59034edb5fe290",
  "deviceSerial": "L45203285",
  "type": "1",
  "protocol": 2,
  "quality": 2,
  "expireTime": 600
}
→ { "data": { "id": "...", "url": "..." }, "errorCode": "0" }
```

| Field | Values |
|---|---|
| `type` | `1` live view, `2` playback from device storage, `3` playback from cloud storage |
| `protocol` | default `1` (private, for the JS SDK), `2` HLS, `3` RTMP |
| `quality` | `1` HD (main stream), `2` fluent (sub-stream) |
| `code` | Stream encryption password (≤ 16 chars); not supported with RTMP |
| `expireTime` | URL validity in seconds (RTMP: 30 s to 720 days) |
| `startTime` / `stopTime` | Playback range, `yyyy-MM-dd HH:mm:ss` |

**HLS/RTMP constraints:** live view only (no playback), no stream encryption, H.264 only, and switching audio or stream requires requesting a new URL.

The guide's "Start Live View / Playback Without Plug-in" flow: your backend gets the token and address, and the browser uses the **JS SDK** from Hikvision's development kit to play it. Live view, playback and two-way audio on on-board devices use the JS SDK too. Use channel `1` for on-board two-way audio. Ask Hikvision support for the JS SDK package, because it isn't included in this repository.

## Finding recordings

| Need | API |
|---|---|
| Recording schedule of a camera | `POST /api/hccgw/video/v1/recordsettings/get` |
| Recording segments in a time range | `POST /api/hccgw/video/v1/record/element/search` (`timeType`, `beginTime`, `endTime`, `targetType`) |

## Exporting an MP4 clip (server-side)

```mermaid
sequenceDiagram
  participant S as Your backend
  participant H as HCT
  S->>H: video/save {cameraId, beginTime, endTime, voiceSwitch}
  H-->>S: taskId
  loop until status = 0 (uploaded)
    S->>H: video/download/url {taskId}
    H-->>S: status, urls[], expireTime
  end
  S->>S: download urls[] before expireTime
```

- `video/save` asks the device to package standard MP4 and upload it. It's asynchronous.
- `video/download/url` `status`: 0 uploaded, 1 uploading, 2 failed, 3 expired, 4 deleted.
- Poll gently (every few seconds) and respect the 5 req/s account limit.
- The mobile SDKs limit a single clip download to 5 minutes (`HPNETSDK1-100017`). Assume similar limits here and export long ranges in chunks.

## Streaming token for the native SDK

`GET /api/hccgw/platform/v1/streamtoken/get` returns `appKey`, `appToken`, `streamAreaDomain` and `expireTime` (7-day validity, refreshable) for streaming through Hik-Connect's streaming layer. How this relates to the mobile SDK's `initWithAreaDomain` is covered in [Mobile SDKs](../mobile/README.md#which-token-do-i-pass-to-the-sdk).

## Solar-powered cameras

Wake the camera first with `POST /api/hccgw/video/v1/video/device/wakeup` `{deviceSerial}`, then request the stream.
