<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.10. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Attendance Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.10. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/attendance/v1/report/totaltimecard/list`](#post-api-hccgw-attendance-v1-report-totaltimecard-list) | Search for Total Time Card. |

<a id="post-api-hccgw-attendance-v1-report-totaltimecard-list"></a>

### POST /api/hccgw/attendance/v1/report/totaltimecard/list

Search for Total Time Card.

**Request URL:** `{areaDomain}/api/hccgw/attendance/v1/report/totaltimecard/list`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | Token. The maximum length is 64. |
| `pageIndex` | Opt. | Integer | Body | Token. The maximum length is 64. |
| `pageSize` | Opt. | Integer | Body | Number of records on each page, which is between 1 and 200. The default value is 20. |
| `beginTime` | Req. | String | Body | Start time, in ISO time format, e.g., 2023-10- 21T11:08:23+08:00. |
| `endTime` | Req. | String | Body | End time, in ISO time format, e.g., 2023-10- 21T11:08:23+08:00. |
| `personName` | Opt. | String | Body | Person name(s), matched by fuzzy search. By default all will be included. |
| `personCode` | Opt. | String | Body | Employee No.(s), matched by fuzzy search. By default all will be included. |
| `personGroupIds` | Opt. | String[] | Body | Person group ID list. By default it is the department which the account has permission for. |
| `dateFormat` | Opt. | String | Body | Date format, by default represented by "yyyy/MM/dd". See details in Date Format Type . |
| `timeFormat` | Opt. | String | Body | Date format, by default represented by "HH:mm". See details in Time Format Type . |
| `durationFormat` | Opt. | String | Body | Date format, by default represented by "HH:MM". See details in Time Duration Format Type . |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 20,
  "beginTime": "2024-01-01T00:00:00+08:00",
  "endTime": "2024-01-31T23:59:59+08:00",
  "personName": "abc",
  "personCode": "123",
  "personGroupIds": [],
  "dateFormat": "yyyy/MM/dd",
  "timeFormat": "HH:mm",
  "durationFormat": "HH:MM"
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
| `reportDataList` | Req. | Report | data list. For circumstances where no data exists, an empty list will be returned. |
| `pageIndex` | Req. | Integer | Page No. |
| `pageSize` | Req. | Integer | Number of records per page. |
| `moreData` | Req. | Integer | Whether it is more than one page: 0- no, 1-yes. |

#### Response example

```json
{
  "errorCode": "0",
  "data": {
    "pageIndex": 1,
    "pageSize": 1,
    "moreData": 0,
    "reportDataList": [
      {
        "firstName": "abc",
        "lastName": "def",
        "fullName": "abc def",
        "personCode": "123",
        "fullPath": "xxx",
        "date": "2024/01/01",
        "weekday": 1,
        "timetableName": "Time Table Name",
        "checkInDate": "2024/01/01",
        "checkInTime": "09:00",
        "checkOutDate": "2024/01/01",
        "checkOutTime": "18:00",
        "clockInDate": "2024/01/01",
        "clockInTime": "09:00",
        "clockInSource": 2,
        "clockInDevice": "",
        "clockInArea": "",
        "clockOutDate": "2024/01/01",
        "clockOutTime": "18:00",
        "clockOutSource": 2,
        "clockOutDevice": "",
        "clockOutArea": "",
        "attendanceStatus": 1,
        "workDuration": "00:00",
        "absenceDuration": "00:00",
        "lateDuration": "00:00",
        "earlyDuration": "00:00",
        "breakDuration": "00:00",
        "leaveDuration": "00:00",
        "overtimeDuration": "00:00",
        "workdayOvertimeDuration": "00:00",
        "weekendOvertimeDuration": "00:00"
      }
    ]
  }
}
```

