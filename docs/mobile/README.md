# Mobile SDKs (Android and iOS)

Hikvision ships the **Hik-Partner Pro & Hik-Connect for Teams Network SDK** ("HPNetSDK") for native mobile video:

| Capability | Android (Kotlin) | iOS (Objective-C) |
|---|---|---|
| Initialise | `HPNetSDK.initWithAreaDomain(app, areaDomain, accessToken, appKey, InitCallback)` | `[HPNetSDK initWithAreaDomain:accessToken:appkey:completion:]` |
| Live view | `createPreviewPlayer` → `startRealPlay(streamType, safeKey)` | `createPreviewPlayerWithParam` → `startRealPlayWithSafeKey:streamType:` |
| Playback | `createPlaybackPlayer` → `searchRecordFile` → `startPlayback` | `createPlayBackPlayerWithParam` → `searchRecordFileWithStartTime` → `startPlayBackWithStartTime` |
| Two-way audio | `createIntercom` → `startVoiceTalk` / `stopVoiceTalk` | `[[HPNetTalkPlayer alloc] initTalkPlayerWithParam:]` → `startVoiceTalk` / `stopVoiceTalk` |
| Sound on/off, stream quality, snapshot, local recording, digital zoom, playback speed | ✅ | ✅ |
| Download a clip (≤ 5 min) | `DownloadFileManager.startDownloadFile` | `createRecordDownloaderWithParam` → `startDownloadFileWithStartTime` |
| Min OS | Android 5.0 per the guide; **the AAR declares `minSdkVersion 23` (Android 6.0)** | iOS 10 |
| Emulator / simulator | ❌ Real devices only (ARM ABIs only) | ❌ Real devices only |

- **Android:** [android.md](android.md)
- **iOS:** [ios.md](ios.md)
- **Status and error codes (both platforms):** [sdk-status-and-error-codes.md](sdk-status-and-error-codes.md)

The SDK only handles **media**: streams, audio, recording. Everything else (finding cameras, people, events, door opening) goes through your backend and the [OpenAPI](../guides/authentication.md).

## Architecture

```mermaid
sequenceDiagram
  participant U as Mobile app
  participant B as Your backend
  participant H as HCT OpenAPI
  participant C as HCT streaming
  U->>B: login (your auth)
  B->>H: token/get (AK/SK stay on the server)
  U->>B: GET /me/cameras
  B->>H: areas/cameras/get (filtered to what this user may see)
  B-->>U: [{deviceSerial, channelNo, name}], plus SDK session {areaDomain, accessToken, appKey}
  U->>U: HPNetSDK.initWithAreaDomain(...)
  U->>C: createPreviewPlayer(devSerial, channelNo) → startRealPlay(safeKey)
  C-->>U: video
```

Your backend decides **which cameras** each app user may see. The SDK only needs a device serial number and channel number.

## Which token do I pass to the SDK?

The SDK's `initWithAreaDomain` takes three values:

| SDK parameter | Vendor description | Value for HCT (our reading) |
|---|---|---|
| `areaDomain` | "The domain name of the Hik-Partner Pro OpenAPI. The accessToken is valid within this domain only." | `areaDomain` from `POST /api/hccgw/platform/v1/token/get` |
| `accessToken` | "API access token" | `accessToken` from the same call |
| `appKey` | "Developer account (AK)" | Your OpenAPI **AK** (never the SK) |

The vendor sample uses a Hik-Partner Pro domain (`https://ieuapi.hik-proconnect.com`) because the SDK is shared with Hik-Partner Pro.

The OpenAPI also has `GET /api/hccgw/platform/v1/streamtoken/get`, which returns `appKey`, `appToken`, `streamAreaDomain` (for example `https://isgpopen.ezvizlife.com`) and `expireTime`, "to stream via Hik-Connect SDK". If initialising with the OpenAPI token fails with a permission or token error, try those values instead.

Evidence that the **OpenAPI token** is the right input: the Android AAR contains internal classes for fetching EZVIZ streaming credentials (`platform/bean/EzvizInfoBean`, `platform/param/EzInfoParam`, `getPlatformToken`, `getPlatformAppKey`, `getRefreshInterval`). That suggests the SDK exchanges the OpenAPI token for a stream token on its own.

> ⚠️ **Verify on a real device and confirm with Hikvision support** which pair your SDK build expects for HCT accounts. The vendor guides don't state it explicitly. Update this section once you have confirmed it.

## Security model

The values you hand to the SDK are **bearer credentials**:

- The OpenAPI `accessToken` is valid for **7 days** and grants the account's **full API access**, not just video. Anyone who extracts it from a phone (with a rooted device, a proxy or a memory dump) can call every API, including opening doors, until it expires.
- Our recommendations:
  1. Only ship SDK-based video in **trusted, managed staff apps** (for example security guards or facility managers), not in consumer or tenant apps.
  2. Fetch the SDK session from your backend **after the user logs in**. Keep it in memory only. Never bundle it in the app or write it to disk unencrypted.
  3. Re-fetch it when the SDK reports token errors (status codes `104`, `207`, `304`, *token changed*).
  4. Ask Hikvision whether the `streamtoken/get` credentials are **stream-scoped**. If they are, prefer them over the full OpenAPI token.
  5. For low-trust apps, use a **backend-issued HLS URL** (`live/address/get` with `protocol: 2` and a short `expireTime`) in a standard video player instead. It exposes only one stream for a limited time. Trade-offs: no playback, no encryption, H.264 only.
- Never put the **SK** in an app.

## The `safeKey` (verification code)

`startRealPlay`, `startPlayback`, `startVoiceTalk` and the downloaders take a `safeKey`: the device's **video encryption verification code**. It is needed when stream encryption is enabled on the device. It is usually the 6-character verification code on the device label, unless someone changed it (`devices/add` calls it `streamSecretKey`). Keep it in your backend per device and send it to the app with the camera list. A wrong code gives `HPNETSDK4-400036` and related errors. A missing one gives `HPNETSDK4-400035`.

## Getting the SDK packages

The SDKs are Hikvision proprietary files and are **not included in this repository** (they're listed in `.gitignore`). Get them from Hikvision technical support or your distributor. These docs were written against:

| File | Contents |
|---|---|
| `Hik-Connect for Teams Network SDK (Android).zip` | `HPNetSDK_V3.0.1_20250808.aar` (SDK), `HPNetSDK_V3.0.1_20250808_demo.7z` (Android demo project), and the Android Developer Guide V3.0.0 (PDF) |
| `Hik-Connect for Teams Network SDK (iOS).zip` | `Hpnetsdk_Sample_Ios.zip` (Xcode sample with `libHPNetSDK.a`, headers and `com.hri.hpc.mobile.ios.player.metallib`), and the iOS Developer Guide V3.0.0 (PDF) |

If you keep local copies in your clone, put them in the repository root or in `vendor/`. Both are git-ignored, so they won't be pushed by accident.
