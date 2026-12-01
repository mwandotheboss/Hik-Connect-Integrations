# Time and date formats

Derived from appendix A.2 of the OpenAPI Developer Guide V2.15.500.

## ISO 8601 (used by most APIs)

Date and time joined by an uppercase `T`, followed by the UTC offset. For example, 5:30:08 PM on 3 May 2004 in UTC+8 is written `2004-05-03T17:30:08+08:00` (or the compact form `20040503T173008+08`).

Always send the offset that matches the site's time zone. Event timestamps you receive (`occurTime`, `occurrenceTime`) also carry an offset, or are UTC with a trailing `Z`. Convert them to the recipient's local time before showing them to people.

Some APIs use other formats. Check the endpoint's reference:

| Where | Format |
|---|---|
| Video playback and live address (`startTime`, `stopTime`) | `yyyy-MM-dd HH:mm:ss` |
| Message queue `basicInfo.occurrenceTime` (polling examples) | `yyyy-MM-dd HH:mm:ss` in some examples, ISO 8601 in others. Parse both. |
| Person validity in `PersonInfo(1)` | Epoch milliseconds |
| `clientLocalTime` (temporary passes, QR codes) | ISO 8601 with offset |

## Date format type (`dateFormat` in attendance reports)

| Format | Example | Notes |
|---|---|---|
| `yyyy/MM/dd` | 2024/01/31 | **Default.** 4-digit year, zero-padded month and day |
| `yyyy-MM-dd` | 2024-01-31 | |
| `yyyy.MM.dd` | 2024.01.31 | |
| `dd/MM/yyyy` | 31/01/2024 | |
| `dd-MM-yyyy` | 31-01-2024 | |
| `MM-dd-yyyy` | 01-31-2024 | |
| `yy-MM-dd` | 24-01-31 | 2-digit year |
| `yy/MM/dd` | 24/01/31 | |
| `dd/MM/yy` | 31/01/24 | The vendor guide's example reads "24.01.31", which looks like a typo |
| `yy.MM.dd` | 24.01.31 | |
| `yyyyddMM` | 20243101 | |
| `yyyyMMdd` | 20240131 | |
| `MMddyyyy` | 01312024 | |
| `ddMMyyyy` | 31012024 | |
| `yyddMM` | 243101 | |
| `yyMMdd` | 240131 | |
| `MMddyy` | 013124 | |
| `ddMMyy` | 310124 | |

## Time format type (`timeFormat`)

| Format | Example | Notes |
|---|---|---|
| `HH:mm` | 13:30, 01:30 | **Default.** 24-hour, zero-padded |
| `h:mm` | 1:30 | 12-hour, not padded |
| `hh:mm tt` | 01:30 AM | `tt` = AM/PM |
| `h:mm tt` | 1:30 AM | |
| `HH:mm:ss` | 01:30:05 | |
| `h:mm:ss` | 1:30:05 | |
| `hh:mm:ss tt` | 01:30:05 AM | |
| `h:mm:ss tt` | 1:30:05 AM | |
| `HHmm` | 1330 | |
| `Hmm` | 130 | 24-hour, not padded |
| `HHmmss` | 013005 | |
| `hmmss` | 13005 | |

## Time duration format type (`durationFormat`)

| Format | Example | Meaning |
|---|---|---|
| `HH:MM` | 01:30 | **Default.** Hours and minutes |
| `MM` | 120 | Minutes only |

> Tip: when you parse attendance reports in code, request the machine-friendly formats explicitly: `"dateFormat": "yyyy-MM-dd"`, `"timeFormat": "HH:mm:ss"`, `"durationFormat": "MM"`.
