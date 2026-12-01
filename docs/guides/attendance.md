# Time and attendance

HCT computes attendance from authentication events on terminals configured for attendance. The OpenAPI exposes the result as a **Total Time Card** report, and you can get the raw check-ins and check-outs in real time as messages.

Reference: [Attendance API](../reference/api/10-attendance.md) · [TotalTimeCardReportData](../reference/objects.md#totaltimecardreportdata-a3164)

## Three ways to get attendance data

| Need | Use | Latency |
|---|---|---|
| React the moment someone checks in or out (SMS, push, dashboard) | Authentication **messages** (`Msg110xxx`) with `intelliInfo.attendanceStatus`. See the [attendance SMS use case](../use-cases/attendance-sms-notifications.md) | Seconds |
| Raw swipe history for a period (audit, backfill) | `POST /api/hccgw/acs/v1/event/certificaterecords/search` | On demand |
| Official per-day result (late, early leave, absent, durations) for payroll or HR | `POST /api/hccgw/attendance/v1/report/totaltimecard/list` | On demand, after HCT has computed the day |

```mermaid
sequenceDiagram
  participant S as Your system
  participant H as HCT
  S->>H: (optional) certificaterecords/search: did person X badge on day D?
  S->>H: attendance/v1/report/totaltimecard/list {beginTime, endTime, ...}
  H-->>S: reportDataList[] per person per day
```

## Total Time Card report

```json
POST /api/hccgw/attendance/v1/report/totaltimecard/list
{
  "pageIndex": 1,
  "pageSize": 200,
  "beginTime": "2026-11-01T00:00:00+03:00",
  "endTime": "2026-11-30T23:59:59+03:00",
  "personGroupIds": [],
  "dateFormat": "yyyy-MM-dd",
  "timeFormat": "HH:mm:ss",
  "durationFormat": "MM"
}
```

- `pageSize` ranges from 1 to 200 (default 20). Keep paging while `moreData` is `1`.
- Filter with `personName` / `personCode` (fuzzy) and `personGroupIds`. By default, the report covers the departments the account can see.
- Request the machine-friendly formats shown above. See [Time formats](../reference/time-formats.md).

### Key fields per row (one person, one day)

| Field | Meaning |
|---|---|
| `personCode`, `fullName`, `groupName` | Who |
| `date`, `weekday` (0 = Sunday) | Which day |
| `timetableName`, `checkInTime`, `checkOutTime` | The **required** schedule |
| `clockInTime`, `clockInDevice`, `clockInArea`, `clockInSource` | The **actual** first clock-in |
| `clockOutTime`, `clockOutDevice`, `clockOutArea`, `clockOutSource` | The **actual** last clock-out |
| `attendanceStatus` | 1 normal, 2 late, 3 early leave, 4 late and early leave, 5 absent, 6 leave |
| `workDuration`, `lateDuration`, `earlyDuration`, `absenceDuration`, `breakDuration`, `leaveDuration`, `overtimeDuration`, `workdayOvertimeDuration`, `weekendOvertimeDuration` | Durations in your `durationFormat` |

`clockInSource` / `clockOutSource`: 0 unknown, 1 original record (device), 2 correction application, 3 mobile client, 4 not required.

> ⚠️ `attendanceStatus` means different things in different places. In the **report** it is the day's *result* (late, absent, ...). In **events and swipe records** it is the *check type* (1 check-in, 2 check-out, 3/4 break, 5/6 overtime). Don't mix them up.

## Typical integrations

- **Payroll / HRIS export:** nightly job pulls the previous day (or the pay period) and upserts rows keyed by `personCode` + `date`.
- **Late or absent alerts:** at mid-morning, pull today's report and notify supervisors about status 2 or 5.
- **Real-time notifications:** see the [attendance SMS use case](../use-cases/attendance-sms-notifications.md).

## Prerequisites in HCT

Timetables, shifts and attendance rules, plus which terminals count for attendance, are configured in the HCT web client. The OpenAPI only reads the results. If reports come back empty, check the attendance configuration and that persons are in departments covered by attendance rules.
