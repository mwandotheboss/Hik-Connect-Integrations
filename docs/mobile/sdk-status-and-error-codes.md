# HPNetSDK status and error codes (Android and iOS)

From appendices C and D of the HPNetSDK developer guides V3.0.0. The codes are identical on both platforms.

## Status codes (delivered through the player and talk callbacks)

| Code | Meaning | Suggested handling |
|---|---|---|
| 101 | Live view started | Hide the spinner |
| 102 | Stream type switched | |
| 103 | Live view stopped: continuous live-view time limit reached | Offer a "continue watching" button |
| 104 | Live view stopped: token changed | Fetch a new SDK session, re-init, restart |
| 105 | Same device channel already in use | |
| 201 | Playback started | |
| 202 | Playback ended | |
| 203 | Playback paused | |
| 204 | Playback resumed | |
| 206 | Playback stopped: continuous playback time limit reached | |
| 207 | Playback stopped: token changed | Refresh session |
| 208 | Same device channel already in use | |
| 301 | Two-way audio started | |
| 302 | Two-way audio ended | |
| 303 | Two-way audio stopped: time limit reached | |
| 304 | Two-way audio stopped: token changed | Refresh session |

## Error codes

| Code(s) | Meaning |
|---|---|
| `HPNETSDK1-100001` | Protocol parsing error |
| `HPNETSDK1-100005` | Network request timed out |
| `HPNETSDK1-100007` | Network exception |
| `HPNETSDK1-100015` | The player is not playing |
| `HPNETSDK1-100016` | SDK not initialised |
| `HPNETSDK1-100017` | Download duration exceeds the limit (5 minutes) |
| `HPNETSDK1-100018` | Incorrect parameter |
| `HPNETSDK4-400035` | Verification code (`safeKey`) required |
| `HPNETSDK4-400036`, `HPNETSDK4-320021`, `HPNETSDK4-120010` | Verification code error |
| `HPNETSDK4-10070`, `HPNETSDK4-250000`, `HPNETSDK4-110031` | No permission |
| `HPNETSDK4-120001` | Channel does not exist |
| `HPNETSDK4-120002`, `-120007`, `-120023`, `-395404`, `-400901` | Device offline |
| `HPNETSDK4-120008`, `-390001`, `-395405` | Device response timed out |
| `HPNETSDK4-320015`, `-390027`, `-390037`, `-390034` | Streaming timed out |
| `HPNETSDK4-391009`, `-391209`, `-395411`, `-396520`, `-400034`, `-400031`, `-400032` | Network exception |
| `HPNETSDK4-395454` | Streaming interrupted |
| `HPNETSDK4-395416`, `-395546`, `-395547` | Device connection limit reached |
| `HPNETSDK4-000000`, `HPNETSDK4-110001` | Parameter error |
| `HPNETSDK4-410030` | Invalid device serial number |
| `HPNETSDK4-320027` | Encapsulation failed |
| `HPNETSDK4-400097` | Starting download failed (Android) |
| `HPNETSDK4-400098` | Stopping download failed (Android) |
| `HPNETSDK4-400099` | Unknown error (Android) |
| `HPNETSDK4-510000` | Two-way audio via channel not supported by this device |
