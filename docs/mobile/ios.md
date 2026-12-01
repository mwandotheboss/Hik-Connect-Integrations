# iOS: HPNetSDK integration

Based on the *HPP & HCT Network SDK (iOS) Developer Guide* V3.0.0 and the bundled `Hpnetsdk_Sample_Ios` Xcode project. Read the [mobile overview](README.md) first: it covers the token and security model and the `safeKey`.

## Package facts

| Item | Value |
|---|---|
| Library | `libHPNetSDK.a` (static) + headers, in `Hpnetsdk_Sample_Ios/Hpnetsdk_Sample_Ios/HPNETSDK/` |
| Required resource | `com.hri.hpc.mobile.ios.player.metallib` (Metal shaders for the player) |
| Language | Objective-C API (use from Swift through a bridging header) |
| Minimum iOS | 10 |
| Simulator | ❌ Not supported. Test on real devices |
| Sample screens | `ViewController.m`, `TestPreviewViewController.m` (live view), `TestPlayBackViewController.m` (playback), `MultimediaHelper.m` |

## 1. Add the SDK

1. Unzip `Hik-Connect for Teams Network SDK (iOS).zip`, then `Hpnetsdk_Sample_Ios.zip`.
2. Copy the `HPNETSDK` folder (`libHPNetSDK.a` + headers) into your project and add `libHPNetSDK.a` to **Link Binary With Libraries**.
3. Add `com.hri.hpc.mobile.ios.player.metallib` to the target's **Copy Bundle Resources**.
4. Link these system frameworks and libraries:
   `AudioToolbox`, `AVFoundation`, `CoreMedia`, `CoreTelephony`, `GLKit`, `MobileCoreServices`, `OpenAL`, `VideoToolbox`, `SystemConfiguration`, `libbz2.tbd`, `libc++.tbd`, `libc++abi.tbd`, `libiconv.tbd`, `libstdc++.tbd`, `libz.tbd`.
   The guide also lists versioned variants (`libbz2.1.0`, `libiconv.2.4.0`, `libstdc++.6.0.9`). Modern Xcode no longer ships `libstdc++`. If linking fails on it, test whether the static library actually needs it, or ask Hikvision for an updated build.
5. **Build Settings → Other Linker Flags:** add `-ObjC`.
6. **Build Settings → Enable Bitcode:** `No` (Xcode 14+ has removed bitcode anyway).
7. **Info.plist:** add `NSMicrophoneUsageDescription` (two-way audio) and `NSPhotoLibraryAddUsageDescription` (snapshots and recordings saved to the album by default).
8. **Swift:** create a bridging header that imports the SDK headers, for example `#import "HPNetSDK.h"`.

## 2. Initialise

```objc
[HPNetSDK initWithAreaDomain:session.areaDomain        // from your backend
                 accessToken:session.accessToken       // never hard-code
                      appkey:session.appKey            // AK only - never the SK
                  completion:^(HPNetError *error) {
    if (error) { NSLog(@"init failed %@ %@", error.code, error.message); }
}];
NSString *version = [HPNetSDK getSDKVersion];
```

**Swift:** Swift treats Objective-C selectors that start with `init` specially, so a class method named `initWithAreaDomain:…` may not import cleanly. The simplest fix is a small Objective-C shim, exposed through the bridging header:

```objc
// HCTSDKBridge.h / .m
@interface HCTSDKBridge : NSObject
+ (void)startWithDomain:(NSString *)d token:(NSString *)t appKey:(NSString *)k completion:(void (^)(HPNetError *_Nullable))c;
@end
@implementation HCTSDKBridge
+ (void)startWithDomain:(NSString *)d token:(NSString *)t appKey:(NSString *)k completion:(void (^)(HPNetError *))c {
    [HPNetSDK initWithAreaDomain:d accessToken:t appkey:k completion:c];
}
@end
```

```swift
HCTSDKBridge.start(withDomain: session.areaDomain, token: session.accessToken, appKey: session.appKey) { error in
    if let error { print("init failed", error.code ?? "", error.message ?? "") }
}
```

## 3. Live view

```objc
HPNetPlayerParam *param = [[HPNetPlayerParam alloc] init];
param.devSerial = @"123456789";
param.channelNo = 1;
param.playWnd   = self.playerView;              // UIView

// createPreviewPlayerWithParam: is an *instance* method in HPNetSDK.h
// (alternatively: [[HPNetPreviewPlayer alloc] initPreviewPlayerWithParam:param])
self.sdk = [[HPNetSDK alloc] init];
self.previewPlayer = [self.sdk createPreviewPlayerWithParam:param];
[self.previewPlayer setPreviewDelegate:self];   // HPNetPreviewPlayerDelegate
[self.previewPlayer startRealPlayWithSafeKey:safeKey streamType:HPNetSteamType_Low]; // _Low / _Middle / _High

#pragma mark - HPNetPreviewPlayerDelegate
- (void)didReceivedMessageOfPreview:(HPNetPreviewPlayer *)player messageCode:(HPNetPreviewMessageCode)code {
    // 101 started, 102 stream switched, 103 time limit, 104 token changed (refresh + re-init), 105 channel in use
}
- (void)didPreviewFail:(HPNetPreviewPlayer *)player error:(HPNetError *)error { /* show error.code */ }
- (NSString *)recordNeedFileOfPreview:(HPNetPreviewPlayer *)player { return nil; /* nil = save to album */ }
// (the PDF calls this recordFilePathOfPreview:, but the header declares recordNeedFileOfPreview:)
```

While playing: `openPlaySound` / `closePlaySound`, `changeStreamType:`, `capturePicture:`, `startLocalRecord` / `stopLocalRecordComplete:`, `electricZoomWithOriginalSize:targetRect:` / `closeEletricZoom`. Stop with `stopRealPlay`.

## 4. Playback

```objc
self.playbackPlayer = [self.sdk createPlayBackPlayerWithParam:param];   // or [[HPNetPlayBackPlayer alloc] initPlayBackPlayerWithParam:param]
self.playbackPlayer.playBackDelegate = self;   // HPNetPlayBackPlayerDelegate (a weak property in the header)

[self.playbackPlayer searchRecordFileWithStartTime:start stopTime:stop
    completion:^(NSArray<HPNetRecordFile *> *records, HPNetError *error) {
        // records[i].startTime / endTime / type (0 scheduled, 1 event)
}];
[self.playbackPlayer startPlayBackWithStartTime:start stopTime:stop safeKey:safeKey];
[self.playbackPlayer playBackPause];  [self.playbackPlayer playBackResume];
[self.playbackPlayer getCapacitySupport:HPNetCapacityType_quickPlayBack
                               complete:^(BOOL isSupport) { if (isSupport) [self.playbackPlayer setPlayBackSpeed:HPNETPlayBackSpeed_2]; }
                                   fail:^(HPNetError *e) {}];
NSDate *osd = [self.playbackPlayer getOSDTime];   // current playback timestamp (for a scrubber UI)
[self.playbackPlayer stopPlay];
// Delegate: didReceivedMessageOfPlayBack:messageCode:, didPlayBackFail:error:, recordNeedFileOfPlayBack:
```

## 5. Two-way audio

```objc
self.talkPlayer = [[HPNetTalkPlayer alloc] initTalkPlayerWithParam:param];  // devSerial + channelNo
[self.talkPlayer setTalkDelegate:self];                 // HPNetTalkPlayerDelegate
[self.talkPlayer startVoiceTalk:YES safeKey:safeKey];   // YES = via device, NO = via channel
[self.talkPlayer stopVoiceTalk];
// HPNetTalkPlayerDelegate: didReceivedMessageOfTalk:messageCode: (301 started, 302 ended, 303 limit, 304 token changed), didTalkFail:error:
```

> The vendor guide calls this initializer `initWithTalkPlayerWithParam` and shows an Android Kotlin snippet by mistake. The code above follows `HPNetTalkPlayer.h`.

## 6. Download a clip (≤ 5 minutes)

```objc
HPNetDownLoadParam *dp = [[HPNetDownLoadParam alloc] init];
dp.devSerial = @"123456789"; dp.channelNo = 1;
self.downloader = [self.sdk createRecordDownloaderWithParam:dp];
NSString *path = [NSTemporaryDirectory() stringByAppendingPathComponent:@"clip.mp4"];
[self.downloader startDownloadFileWithStartTime:start stopTime:stop safeKey:safeKey saveFilePath:path
                                    resultBlock:^(NSString *filePath, HPNetError *error) { }];
[self.downloader stopDownloadFile];
```

## Troubleshooting

See [Android troubleshooting](android.md#troubleshooting). The codes are the same on both platforms: [sdk-status-and-error-codes.md](sdk-status-and-error-codes.md).

## Known vendor-doc quirks

Verified against the headers shipped in the sample (`HPNETSDK/*.h`):

- `createPreviewPlayerWithParam:`, `createPlayBackPlayerWithParam:` and `createRecordDownloaderWithParam:` are **instance** methods of `HPNetSDK`. Some PDF examples call them as class methods, which won't compile. Only `initWithAreaDomain…`, `getSDKVersion` and `getLastError` are class methods.
- The playback delegate is the `playBackDelegate` property, not `setPlaybackDelegate:`.
- The recording-path delegate methods are `recordNeedFileOfPreview:` / `recordNeedFileOfPlayBack:`, not `recordFilePathOf…`.
- The talk initializer is `initTalkPlayerWithParam:`, with `setTalkDelegate:`.
- The `HPNetPlayerParam` property is `channelNo` (the PDF says `cannelNo`).
- The `safeKey` type in the `startVoiceTalk` table says `BOOL`. It is a nullable `NSString`.
- `stioVoiceTalk` in an example is a typo for `stopVoiceTalk`.
