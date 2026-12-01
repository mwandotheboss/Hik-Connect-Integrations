# 1. Overview

## What Hik-Connect for Teams is

Hik-Connect for Teams (HCT, also called Hik-Connect "team mode") is Hikvision's cloud platform for managing security devices across one or more sites. It is aimed at small and medium businesses and multi-site organisations. A company admin owns the account, adds team members with roles, and manages everything from the HCT web client or the Hik-Connect mobile app. Installers usually create the site in Hik-Partner Pro and hand it over to the customer.

HCT covers video security, access control, video intercom, time and attendance, alarms, ANPR and on-board (vehicle) monitoring. Which services you can use depends on your country or region and on the service package you buy.

For integrators, HCT exposes three things:

| Integration surface | What it is for | Where it runs | Docs |
|---|---|---|---|
| **OpenAPI** (REST/JSON) | Everything: devices, areas, people, credentials, access levels, alarms, events, attendance reports, ANPR, video URLs | Your **backend** | [Guides](guides/) and the [API reference](reference/api/README.md) |
| **Network SDK (HPNetSDK)** for Android and iOS | Native live view, playback, two-way audio, snapshots, local recording, clip download | Your **mobile app** | [Mobile SDKs](mobile/README.md) |
| **JS SDK** (web) | Live view, playback and two-way audio in a browser without a plug-in | Your **web front end** | [Video guide](guides/video.md) |

## Capability map

The OpenAPI groups its endpoints into the modules below. The number of endpoints per module is shown for scale.

| Module | Endpoints | What you can do | Guide |
|---|---:|---|---|
| System | 5 | Get a token, platform info, service package usage, streaming token, user list | [Authentication](guides/authentication.md) |
| Resources | 21 | Devices (add/edit/delete/refresh), areas, cameras, alarm inputs/outputs, doors, thumbnails, time zones | [Devices and resources](guides/devices-and-resources.md) |
| Alarms | 11 | Alarm rules, priorities, schedules, linkages, alarm logs, alarm subscription and pull | [Alarms](guides/alarms.md), [Receiving events](guides/receiving-events.md) |
| Messages | 3 | Subscribe to and pull raw device messages: access-control swipes, intercom calls, vehicle telemetry | [Receiving events](guides/receiving-events.md) |
| Video | 6 | Recording schedule, live/playback URLs, clip search, MP4 export, wake solar cameras | [Video](guides/video.md) |
| Video intercom | 15 | Buildings, rooms, residents, temporary passes (PIN/QR), answer calls, ISAPI pass-through | [Video intercom](guides/video-intercom.md) |
| Access control | 8 | Open doors remotely, Bluetooth key, card-swipe record search, assign access levels to people | [People and access control](guides/people-and-access-control.md) |
| Persons | 17 | Departments, persons, face photos, fingerprints, cards, PINs, QR codes | [People and access control](guides/people-and-access-control.md) |
| Access levels | 7 | Create access levels, schedule templates, add doors/devices to levels | [People and access control](guides/people-and-access-control.md) |
| On-board monitoring | 15 | Vehicles, drivers, driver groups, face distribution, ACC status | [On-board monitoring](guides/on-board-monitoring.md) |
| Attendance | 1 | Total time card report (per person per day) | [Attendance](guides/attendance.md) |
| Maintenance | 2 | Offline history and device health | [Devices and resources](guides/devices-and-resources.md) |
| BI | 1 | Customer traffic (people counting) reports | [Devices and resources](guides/devices-and-resources.md#people-counting-bi) |
| ANPR | 8 | Plate lists, add/edit/delete plates, passing records, barrier gate control | [ANPR](guides/anpr.md) |
| Webhook | 3 | Configure push delivery of alarms and messages | [Webhooks](guides/webhooks.md) |

## Key concepts

| Term | Meaning |
|---|---|
| **AK / SK** | Access key (`appKey`) and secret key (`secretKey`/`appSecret`). You get them from Hikvision technical support for your HCT account. They are exchanged for a token. Treat the SK like a password. |
| **Token** | `accessToken` from `POST /api/hccgw/platform/v1/token/get`. Sent as the `Token` header on every other call. Valid for 7 days. |
| **areaDomain** | Base URL of the data centre that holds your account, returned with the token (for example `https://isgp.hikcentralconnect.com`). Every API URL is `{areaDomain}/api/...`. |
| **Area** | A logical site or zone. Devices, cameras, doors and vehicles live in areas, and areas can nest. |
| **Physical vs logical resources** | A *device* (NVR, face terminal, alarm panel) is physical. The *cameras, alarm inputs/outputs and doors* it exposes are logical resources added to areas. |
| **Alarm** | A device event that matched an **alarm rule** you configured on the platform. Delivered through the alarm queue. |
| **Message** | A raw event a device uploads with no rule involved, such as a card swipe, an intercom call or GPS. Delivered through the message queue. |
| **Person / department** | People are stored in departments (also called person groups). A person can carry credentials: a face photo, up to 2 cards, up to 2 fingerprints and a PIN. |
| **Access level** | A group of doors and devices plus a schedule. Assigning a person to an access level pushes that person's credentials to those devices. |
| **Element** | An access-control point in an event: a door (`1002`), an access-control device (`2002`) or a two-way audio device (`2008`). |

## How an integration fits together

```mermaid
flowchart LR
  subgraph HCT["Hik-Connect for Teams cloud"]
    API["OpenAPI<br/>{areaDomain}/api/hccgw/..."]
    MQ["Alarm & message queues"]
  end
  DEV["Devices on site<br/>(NVRs, cameras, face terminals,<br/>intercoms, alarm panels)"] -- "events, video" --> HCT
  BE["Your backend<br/>(holds AK/SK, token,<br/>business logic)"]
  BE -- "REST calls with Token header" --> API
  MQ -- "Webhook push (HTTPS POST)<br/>or polling" --> BE
  WEB["Your web app<br/>(JS SDK)"] -- "your own API" --> BE
  APP["Your Android / iOS app<br/>(HPNetSDK)"] -- "your own API" --> BE
  APP -- "live view / playback streams" --> HCT
  BE -- "SMS, email, ERP, payroll..." --> EXT["Other systems"]
```

Ground rules that apply to every integration:

1. **Only your backend holds the AK/SK.** Web and mobile clients talk to your backend, never to the token API.
2. **Use one token per account and refresh it centrally.** See [Authentication](guides/authentication.md).
3. **Stay under 5 requests per second per account.** This is the documented rate limit.
4. **Get events by push or by pull, not both.** Once a webhook is configured, polling may stop returning messages. See [Receiving events](guides/receiving-events.md).

## Limits and constraints worth knowing up front

| Constraint | Value | Source |
|---|---|---|
| Request rate | ≤ 5 requests/second | Protocol rules |
| Token lifetime | 7 days; calling the token API again resets it to 7 days | Token API |
| Message/alarm retention in queue | 3 days by default | Alarm capabilities |
| Subscription auto-cancel | If not pulled for 2 days | Subscribe-to-messages workflow |
| Recommended poll interval | 500 ms, timed from the end of the previous `complete` call | Alarm capabilities |
| Webhook | 1 configuration per account, HTTPS only, 5 s timeout, retries 0–5 or unlimited for 2 h | Webhook APIs |
| Persons | 100 on the free tier, 50,000 on paid tiers | Error `CCF038029` |
| Cards / fingerprints per person | 2 / 2 | Errors `CCF038032`, `CCF038039` |
| Free-tier vehicles | 10 vehicles and 8 camera channels | On-board monitoring |
| Search time range (some APIs) | ≤ 1 day | Error `OPEN000027` |
| Page size | 1–500 (many APIs document 1–200) | Error `OPEN000025` |
| Plug-in-free video regions | Singapore, North America, South America and Europe; not India or Russia | Video capabilities |
| Dynamic QR codes | Valid 60 s | Temporary passes |

## Source documents

These docs are derived from the following vendor documents. They are not redistributed here; get them from Hikvision technical support:

- *Hik-Connect for Teams OpenAPI Developer Guide* V2.15.500 (2026-09-04).
- *Hik-Partner Pro & Hik-Connect for Teams Network SDK (Android) Developer Guide* V3.0.0 (2024-12-26), inside the Android SDK zip.
- *Hik-Partner Pro & Hik-Connect for Teams Network SDK (iOS) Developer Guide* V3.0.0 (2024-12-26), inside the iOS SDK zip.

Where these docs add advice that the vendor guide does not state, they say so. When in doubt, the vendor PDF wins.
