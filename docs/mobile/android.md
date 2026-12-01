# Android: HPNetSDK integration

Based on the *HPP & HCT Network SDK (Android) Developer Guide* V3.0.0 and `HPNetSDK_V3.0.1_20250808.aar`. Read the [mobile overview](README.md) first: it covers the token and security model and the `safeKey`.

## Package facts

| Item | Value |
|---|---|
| Artifact | `HPNetSDK_V3.0.1_20250808.aar` (≈ 43 MB) |
| Package | `hik.common.os.hpnetsdk` (main entry: `HPNetSDK`) |
| `minSdkVersion` / `targetSdkVersion` (AAR manifest) | **23** / 33. The PDF says "Android 5.0 or above", but the AAR requires API 23 |
| Native ABIs | `arm64-v8a`, `armeabi-v7a` only, so **no x86 emulators**. Test on real devices |
| Language | Kotlin API (callable from Java) |
| Permissions merged from the AAR | `INTERNET`, `CHANGE_NETWORK_STATE`, `ACCESS_WIFI_STATE`, `CHANGE_WIFI_STATE`, `READ/WRITE_EXTERNAL_STORAGE`, `MODIFY_AUDIO_SETTINGS`, `RECORD_AUDIO` (two-way audio) |

## 1. Add the SDK

1. Unzip `Hik-Connect for Teams Network SDK (Android).zip`. Copy `HPNetSDK_V3.0.1_20250808.aar` to `app/libs/`.
2. Add it and its required third-party libraries:

```kotlin
// app/build.gradle.kts
android {
    defaultConfig {
        minSdk = 23
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
    }
}

dependencies {
    implementation(files("libs/HPNetSDK_V3.0.1_20250808.aar"))

    // Required by HPNetSDK (versions are not specified by the vendor; align with the demo project)
    implementation("com.squareup.okhttp3:okhttp:<version>")
    implementation("com.squareup.okhttp3:logging-interceptor:<version>")
    implementation("com.squareup.okio:okio:<version>")
    implementation("com.google.code.gson:gson:<version>")
    implementation("com.squareup.retrofit2:retrofit:<version>")
    implementation("com.squareup.retrofit2:converter-gson:<version>")
    implementation("com.squareup.retrofit2:adapter-rxjava2:<version>")
    implementation("io.reactivex.rxjava2:rxjava:<version>")
    implementation("io.reactivex.rxjava2:rxandroid:<version>")
}
```

> Take the exact dependency versions from the demo project (`HPNetSDK_V3.0.1_20250808_demo.7z` → its `build.gradle`) to avoid binary incompatibilities. Extract it with 7-Zip.

3. Ask for `RECORD_AUDIO` at runtime before two-way audio. On Android 10+, write snapshots and recordings to app-specific storage (`context.getExternalFilesDir(...)`) instead of relying on legacy external-storage permissions.

### Imports (verified against `classes.jar`)

```kotlin
import hik.common.os.hpnetsdk.HPNetSDK
import hik.common.os.hpnetsdk.Type
import hik.common.os.hpnetsdk.MessageCode
import hik.common.os.hpnetsdk.callback.InitCallback
import hik.common.os.hpnetsdk.callback.PreviewCallback
import hik.common.os.hpnetsdk.callback.PlaybackCallback
import hik.common.os.hpnetsdk.callback.IntercomCallback
import hik.common.os.hpnetsdk.error.HPNetError
import hik.common.os.hpnetsdk.error.HPNetSDKException
import hik.common.os.hpnetsdk.error.ErrorManager
import hik.common.os.hpnetsdk.player.IPlayer
import hik.common.os.hpnetsdk.player.IIntercom
import hik.common.os.hpnetsdk.player.HPNetPreviewPlayer
import hik.common.os.hpnetsdk.player.HPNetPlaybackPlayer
import hik.common.os.hpnetsdk.player.SupportItem
import hik.common.os.hpnetsdk.player.param.HPNetPlayerParam
import hik.common.os.hpnetsdk.player.param.HPNetIntercomParam
import hik.common.os.hpnetsdk.player.download.DownloadFileManager
import hik.common.os.hpnetsdk.player.download.DownloadFileResultCallback
import hik.common.os.hpnetsdk.record.HPNetRecordFile
```

The AAR bundles the EZVIZ player (`com.videogo.*`). If your app already includes the EZVIZ Open SDK, expect duplicate-class conflicts.

## 2. Initialise

Call this once, after your backend has returned the SDK session (see [Which token?](README.md#which-token-do-i-pass-to-the-sdk)):

```kotlin
HPNetSDK.initWithAreaDomain(
    application,
    session.areaDomain,      // e.g. https://ieu....  (from your backend)
    session.accessToken,     // from your backend - never hard-code
    session.appKey,          // AK only - never the SK
    object : InitCallback {
        override fun onInitSuccess() { /* ready */ }
        override fun onInitFail(error: HPNetError) { Log.e(TAG, "init ${error.code} ${error.message}") }
    }
)
val version = HPNetSDK.getSDKVersion()
```

## 3. Live view

```kotlin
class LiveActivity : AppCompatActivity(), PreviewCallback {
    private var player: HPNetPreviewPlayer? = null

    fun start(devSerial: String, channelNo: Int, safeKey: String?) {
        val param = HPNetPlayerParam(devSerial, channelNo, surfaceView)
        player = HPNetSDK.createPreviewPlayer(param, this)
        player?.startRealPlay(Type.STREAM_LOW, safeKey)      // STREAM_LOW / STREAM_MID / STREAM_HIGH
    }

    override fun didReceivedMessage(player: IPlayer, messageCode: Int) {
        when (messageCode) {
            MessageCode.PREVIEW_START -> { /* 101: live view started */ }
            MessageCode.PREVIEW_STREAM_CHANGED -> { /* 102 */ }
            MessageCode.PREVIEW_AUTO_STOP -> { /* 103: continuous live-view time limit reached */ }
            MessageCode.PREVIEW_TOKEN_CHANGED -> { /* 104: refresh session from backend, re-init, restart */ }
            MessageCode.PREVIEW_CHANNEL_OCCUPANCY -> { /* 105: channel in use */ }
        }
    }
    override fun didOperateFail(player: IPlayer, operateType: Int, error: HPNetError) {
        Log.e(TAG, "op=$operateType ${error.code} ${error.message}")
    }
    override fun getRecordFilePath(player: IPlayer): String =
        File(getExternalFilesDir("recordings"), "${System.currentTimeMillis()}.mp4").path
    // PreviewCallback/PlaybackCallback extend PlayCallback, which also declares getFreeDiskSpace()
    // (not in the PDF). Implement it if the compiler asks for it; check the demo project for its exact signature.

    override fun onStop() { super.onStop(); player?.stopPlay() }
}
```

During live view: `openPlaySound()` / `closePlaySound()`, `changeStreamType(Type.STREAM_HIGH)`, `capturePicture(path)`, `startLocalRecord()` / `stopLocalRecord()`, `electricZoom(originalRect, targetRect)` / `closeElectricZoom()`. Boolean-returning calls report failure details through `ErrorManager.getLastError()`.

## 4. Playback

```kotlin
val player = HPNetSDK.createPlaybackPlayer(HPNetPlayerParam(devSerial, channelNo, surfaceView), playbackCallback)

// searchRecordFile is blocking (@WorkerThread) and throws HPNetSDKException
val end = Calendar.getInstance()
val start = (end.clone() as Calendar).apply { add(Calendar.HOUR_OF_DAY, -24) }
val files: List<HPNetRecordFile> = withContext(Dispatchers.IO) { player.searchRecordFile(start, end) }  // type: 0 scheduled, 1 event

player.startPlayback(start, end, safeKey)
player.pausePlayback(); player.resumePlayback()
if (withContext(Dispatchers.IO) { player.getCapacitySupport(SupportItem.PLAYBACK_SPEED) })
    player.setPlaybackSpeed(Type.PLAYBACK_SPEED_2)                   // _1, _2, _4, _8, _1_2, _1_4, _1_8
player.stopPlay()
```

`PlaybackCallback` mirrors `PreviewCallback`. Use the `MessageCode.PLAYBACK_*` constants: `PLAYBACK_START` (201), `PLAYBACK_FINISH` (202), `PLAYBACK_PAUSE` (203), `PLAYBACK_RESUME` (204), `PLAYBACK_SPEED_CHANGED`, `PLAYBACK_AUTO_STOP` (206), `PLAYBACK_TOKEN_CHANGED` (207) and `PLAYBACK_CHANNEL_OCCUPANCY` (208).

## 5. Two-way audio

```kotlin
val intercom = HPNetSDK.createIntercom(
    HPNetIntercomParam(devSerial = "123456789", channelNo = 1),
    object : IntercomCallback {
        override fun didReceiveMessage(intercom: IIntercom, msgCode: Int) {
            when (msgCode) {
                MessageCode.VOICE_TALK_START -> {}
                MessageCode.VOICE_TALK_FINISH -> {}
                MessageCode.VOICE_TALK_AUTO_STOP -> {}      // time limit
                MessageCode.VOICE_TALK_TOKEN_CHANGED -> {}  // refresh session
            }
        }
        override fun didReceiveError(intercom: IIntercom, error: HPNetError) {}
    })
intercom.startVoiceTalk(isDeviceTalk = true, safeKey = safeKey)  // false = talk via channel (HPNETSDK4-510000 if unsupported)
intercom.stopVoiceTalk()
```

For **on-board** devices, use channel `1`.

## 6. Download a clip

```kotlin
DownloadFileManager.startDownloadFile(
    devSerial, channelNo, safeKey, startTime, endTime,
    File(getExternalFilesDir("clips"), "clip.mp4").path,
    object : DownloadFileResultCallback {
        override fun onSuccess(downloadFilePath: String) {}
        override fun onError(errorCode: String) {}     // HPNETSDK1-100017 = range > 5 minutes
    })
DownloadFileManager.stopDownloadFile()
```

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `UnsatisfiedLinkError` or a crash on start | Running on an x86 emulator, or ABI filters exclude ARM |
| `HPNETSDK1-100016` | `initWithAreaDomain` not called or not yet finished |
| `HPNETSDK4-400035` / `-400036` | `safeKey` missing or wrong |
| `HPNETSDK4-120002` / `-120007` | Device offline |
| `HPNETSDK4-395546` / `-395547` | Device connection limit reached (too many concurrent viewers) |
| Status `104` / `207` / `304` | Token changed or expired: get a fresh session from your backend and re-init |

Full list: [sdk-status-and-error-codes.md](sdk-status-and-error-codes.md).

## Known vendor-doc quirks

- The guide's `createPlayBackPlayer` signature repeats `createPreviewPlayer`. The AAR exposes `HPNetSDK.createPlaybackPlayer(...)`, which returns `HPNetPlaybackPlayer`.
- `HPNetPlayerParam` lists the property as `cannelNo` (typo). Use positional arguments as in the samples.
- The `searchRecordFile` table names the second parameter `stopTime`, but the signature says `endTime`.
