<div align="center">

# Hik-Connect for Teams (HCT) API Integration Guide

**Developer documentation for the Hikvision Hik-Connect for Teams OpenAPI (HikCentral Connect): authentication, webhooks, access control, attendance, alarms, video, ANPR, fleet monitoring, and the Android and iOS Network SDKs, plus end-to-end use cases with working code.**

📖 **Read it as a website:** [mwandotheboss.github.io/Hik-Connect-Integrations](https://mwandotheboss.github.io/Hik-Connect-Integrations/)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![OpenAPI](https://img.shields.io/badge/HCT%20OpenAPI-V2.15.500-red)](docs/reference/api/README.md)
[![Endpoints](https://img.shields.io/badge/endpoints-123-brightgreen)](docs/reference/api/README.md)
[![Android SDK](https://img.shields.io/badge/Android-HPNetSDK%203.0.1-3DDC84?logo=android&logoColor=white)](docs/mobile/android.md)
[![iOS SDK](https://img.shields.io/badge/iOS-HPNetSDK%203.0-000000?logo=apple&logoColor=white)](docs/mobile/ios.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](CONTRIBUTING.md)

[Getting started](docs/02-getting-started.md) ·
[API reference](docs/reference/api/README.md) ·
[Webhooks](docs/guides/webhooks.md) ·
[Attendance SMS use case](docs/use-cases/attendance-sms-notifications.md) ·
[ANPR parking use case](docs/use-cases/anpr-parking-payments.md) ·
[Mobile SDKs](docs/mobile/README.md) ·
[Troubleshooting](docs/troubleshooting.md)

</div>

---

Hikvision's official *Hik-Connect for Teams OpenAPI Developer Guide* is a 400-page PDF. This repository turns it into **searchable, linkable Markdown**, adds the practical knowledge the PDF leaves out (token handling, webhook signature verification, idempotent event processing, mobile security), and documents **complete, real-world integrations** you can copy.

## 🚀 Start here

New to Hik-Connect for Teams? Pick the path that matches what you want to do:

| I want to... | Start with | Time |
|---|---|---|
| **Text staff when they check in or out** | [Attendance SMS: six-step setup](services/attendance-sms/README.md#setup-step-by-step) | ~30 min once you have your keys |
| **Make my first API call** | [Getting started](docs/02-getting-started.md) (bash and PowerShell) | ~15 min |
| **Understand what HCT can do** | [Overview](docs/01-overview.md) | ~10 min read |
| **Build my own integration** | [Overview](docs/01-overview.md) → [Getting started](docs/02-getting-started.md) → [Authentication](docs/guides/authentication.md) → [Receiving events](docs/guides/receiving-events.md) | |
| **Fix something that isn't working** | [Troubleshooting](docs/troubleshooting.md) | |

**Before anything else, you need:** an HCT account with devices added, and an **AK/SK** (API keys) from Hikvision technical support or your distributor. Request the keys first, because they can take a few days.

## Use it if you are building

- 🕘 **Time and attendance** integrations: check-in/check-out SMS, payroll and HR exports, late alerts ([guide](docs/guides/attendance.md))
- 🚪 **Access control** sync: employees, faces, cards, fingerprints, PINs, QR codes, access levels, remote door opening ([guide](docs/guides/people-and-access-control.md))
- 🔔 **Real-time event processing** for alarms, face recognition, card swipes and intercom calls, via webhook or polling ([guide](docs/guides/receiving-events.md))
- 🚨 **Alarm management**: alarm rules, priorities, schedules, linkage actions and alarm logs ([guide](docs/guides/alarms.md))
- 🛠️ **Device management and health**: add devices and areas, list cameras and doors, offline history, device health checks ([guide](docs/guides/devices-and-resources.md))
- 📊 **People counting / footfall** reports for retail sites ([guide](docs/guides/devices-and-resources.md#people-counting-bi))
- 📹 **Video apps**: live view, playback and two-way audio in web, **Android** and **iOS** apps ([guide](docs/guides/video.md), [mobile SDKs](docs/mobile/README.md))
- 🚗 **ANPR / LPR** paid parking and gate automation: entry/exit, fee rules, M-Pesa payment, auto-whitelisting for exit ([use case](docs/use-cases/anpr-parking-payments.md), [guide](docs/guides/anpr.md))
- 🚌 **Fleet / on-board monitoring**: vehicles, drivers, GPS, ADAS and driver-monitoring events ([guide](docs/guides/on-board-monitoring.md))
- 🏢 Visitor management and **video intercom** for residential buildings ([guide](docs/guides/video-intercom.md))

> **Keywords:** Hik-Connect for Teams API, HCT OpenAPI, HikCentral Connect API, Hik-Connect OpenAPI, Hikvision cloud API, Hikvision OpenAPI integration, Hik-Partner Pro, HPNetSDK, Hikvision Android SDK, Hikvision iOS SDK, access control API, attendance API, face recognition terminal webhook, ANPR API, ANPR parking system, licence plate recognition parking payment, M-Pesa parking, video intercom API.

## Table of contents

- [Start here](#-start-here)
- [What's inside](#whats-inside)
- [Quick start](#quick-start)
- [Featured use case: attendance → SMS](#featured-use-case-attendance--sms)
- [Repository layout](#repository-layout)
- [Fork and clone](#fork-and-clone)
- [FAQ](#faq)
- [Contributing](#contributing)
- [Disclaimer and license](#disclaimer-and-license)

## What's inside

| | |
|---|---|
| 📘 **[Guides](docs/README.md)** | Authentication, events, webhooks, people and access control, attendance, devices, alarms, video, intercom, ANPR, fleet / on-board monitoring |
| 🧩 **[Use cases](docs/use-cases/)** | End-to-end designs with diagrams, edge cases, test plans and TypeScript reference code |
| 📚 **[API reference](docs/reference/api/README.md)** | All **123 endpoints** in 15 modules, with parameter tables and request/response examples |
| 🧱 **[Objects](docs/reference/objects.md)** · **[Data dictionary](docs/reference/data-dictionary.md)** · **[Error codes](docs/reference/error-codes.md)** | 170 data structures, every alarm and message type code, and 280+ error codes with fixes |
| 📱 **[Mobile SDKs](docs/mobile/README.md)** | Android (Kotlin) and iOS (Objective-C/Swift) live view, playback, two-way audio and download, checked against the shipped binaries |
| 🛠️ **[pdf-to-docs](tools/pdf-to-docs/README.md)** | Regenerates the reference when Hikvision ships a new guide version |

## Quick start

```bash
# 1. Get a token (use your region's HCT address; AK/SK come from Hikvision support)
curl -s -X POST "https://ieu-team.hikcentralconnect.com/api/hccgw/platform/v1/token/get" \
  -H "Content-Type: application/json" \
  -d '{"appKey":"<AK>","secretKey":"<SK>"}'
# → { "data": { "accessToken": "hcc.xxx", "areaDomain": "https://...", "expireTime": ... }, "errorCode": "0" }

# 2. Call any API on the returned areaDomain with the Token header
curl -s -X POST "<areaDomain>/api/hccgw/resource/v1/devices/get" \
  -H "Content-Type: application/json" -H "Token: hcc.xxx" \
  -d '{"pageIndex":1,"pageSize":50}'
```

The essentials:

- ✅ Every call goes to `{areaDomain}/api/hccgw/...` with a `Token` header.
- ✅ `errorCode: "0"` means success. Always check it, because failures can return HTTP 200.
- ✅ The token is valid for 7 days. Refresh it centrally ([reference client](docs/guides/authentication.md#reference-client-typescript--node-18)).
- ✅ The rate limit is **5 requests per second** per account.
- ✅ Events arrive by **webhook** or **polling**. Pick one per account ([why](docs/guides/receiving-events.md#two-delivery-modes-polling-vs-webhook)).

➡️ Full walkthrough: **[Getting started](docs/02-getting-started.md)**

## Featured use case: attendance → SMS

> *"When an employee checks in or out on a face-recognition terminal, text them a confirmation."*

```mermaid
flowchart LR
  T[Face / card terminal] --> H[Hik-Connect for Teams]
  H -- webhook / poll --> B[Your service]
  B -- check-in or check-out? phone? dedupe --> S[SMS gateway]
```

The [design doc](docs/use-cases/attendance-sms-notifications.md) covers:

- which authentication message types to subscribe to
- how to read `attendanceStatus` (1 = check-in, 2 = check-out), with fallbacks when devices don't report it
- where the phone number comes from
- deduplication, cool-downs and late "offline" events
- reconciliation against the Total Time Card report
- a TypeScript reference implementation you can adapt to any SMS gateway

**Ready to run:** [`services/attendance-sms`](services/attendance-sms/README.md) is a working service that sends through **any SMS gateway**: built-in adapters for Africa's Talking, Celcom Africa and Twilio, plus a generic HTTP adapter. It supports webhook or polling, has no runtime dependencies, runs in dry-run mode by default, and has 39 tests.

```bash
git clone https://github.com/mwandotheboss/Hik-Connect-Integrations.git
cd Hik-Connect-Integrations/services/attendance-sms
cp .env.example .env            # Windows: Copy-Item .env.example .env, then fill in HCT_* and your SMS gateway
npm run cli -- hct:check        # checks your HCT keys
npm start                       # dry-run: logs the SMS instead of sending it
```

Follow the [six-step setup](services/attendance-sms/README.md#setup-step-by-step) for checks at each stage.

## Repository layout

```text
.
├── docs/
│   ├── 01-overview.md                # capability map, concepts, limits
│   ├── 02-getting-started.md         # regions, AK/SK, first call
│   ├── troubleshooting.md            # symptoms → causes → fixes
│   ├── guides/                       # how-to guides per module
│   ├── use-cases/                    # end-to-end integrations
│   ├── mobile/                       # Android + iOS HPNetSDK
│   └── reference/                    # generated: API, objects, dictionary, error codes
├── services/
│   └── attendance-sms/               # runnable: check-in/out → SMS (any gateway)
├── tools/
│   ├── pdf-to-docs/                  # PDF → Markdown generator
│   └── mkdocs/                       # docs website build hooks
├── mkdocs.yml                        # docs website (GitHub Pages)
├── CONTRIBUTING.md
└── LICENSE
```

## Fork and clone

```bash
# Fork on GitHub (top-right "Fork"), then:
git clone https://github.com/<your-username>/Hik-Connect-Integrations.git
cd Hik-Connect-Integrations

# Keep your fork up to date
git remote add upstream https://github.com/mwandotheboss/Hik-Connect-Integrations.git
git fetch upstream && git merge upstream/main
```

The docs are plain Markdown with Mermaid diagrams, so they render directly on GitHub and in VS Code. If you want a docs website, point MkDocs, Docusaurus or GitHub Pages at the `docs/` folder.

**You'll need these from Hikvision (not included here):**

| Item | Where to get it |
|---|---|
| HCT account | Your installer, or self-registration on your region's HCT portal |
| OpenAPI AK/SK | Hikvision technical support or your distributor |
| *OpenAPI Developer Guide* PDF, Android/iOS Network SDK, JS SDK | Hikvision technical support or your distributor |

## FAQ

<details>
<summary><b>What is Hik-Connect for Teams (HCT)?</b></summary>

Hikvision's cloud (VSaaS) platform for businesses ("Hik-Connect team mode"). It manages cameras, NVRs, access control, video intercom, attendance, alarms, ANPR and vehicle devices across sites, from a web client and the Hik-Connect app. Installers typically set sites up through Hik-Partner Pro.
</details>

<details>
<summary><b>How do I get API access (AK/SK) for Hik-Connect for Teams?</b></summary>

Contact Hikvision technical support or your distributor with your HCT account. They issue an `appKey` (AK) and `secretKey` (SK), which you exchange for a token at `POST /api/hccgw/platform/v1/token/get`. See [Getting started](docs/02-getting-started.md).
</details>

<details>
<summary><b>How do I receive real-time events (face recognition, card swipe, alarms)?</b></summary>

Subscribe to message types (`/rawmsg/v1/mq/subscribe`) or alarm types (`/alarm/v1/mq/subscribe`). Then either configure a webhook (`/webhook/v1/config/save`) or poll `/mq/messages` every 500 ms and acknowledge with `/mq/messages/complete`. See [Receiving events](docs/guides/receiving-events.md) and [Webhooks](docs/guides/webhooks.md).
</details>

<details>
<summary><b>How do I verify the Hik-Connect webhook signature?</b></summary>

`X-Hook-Signature = "sha256=" + hex(HMAC_SHA256(signSecret, X-Hook-Timestamp + "." + X-Hook-Batch-Id))`. During URL verification, HCT sends a GET request and your endpoint must return that header. See [Webhooks](docs/guides/webhooks.md#security-signature-verification).
</details>

<details>
<summary><b>How do I tell a check-in from a check-out?</b></summary>

Read `intelliInfo.attendanceStatus` in the access-control authentication event: `1` = on work (check-in), `2` = off work (check-out), `3`/`4` = break start/end, `5`/`6` = overtime start/end, `0` = not configured. See the [attendance use case](docs/use-cases/attendance-sms-notifications.md#4-check-in-or-check-out).
</details>

<details>
<summary><b>Can I show Hikvision live video in my own Android or iOS app?</b></summary>

Yes, with the HPNetSDK (Hik-Partner Pro & Hik-Connect for Teams Network SDK). It supports live view, playback, two-way audio, snapshots, local recording and clip download, on real devices only. See [Mobile SDKs](docs/mobile/README.md), and read the security model before shipping.
</details>

<details>
<summary><b>What are the rate limits?</b></summary>

5 requests per second per account. Some search APIs also limit the time range (often 1 day) and the page size (1–200 or 1–500). See [Overview → Limits](docs/01-overview.md#limits-and-constraints-worth-knowing-up-front).
</details>

<details>
<summary><b>Which regions does Hik-Connect for Teams support?</b></summary>

The guide lists Europe, Singapore, North America, South America, India and Russia server addresses ([table](docs/02-getting-started.md#step-1-get-an-hct-account-and-find-your-region)). The token response returns the exact `areaDomain` for your account.
</details>

## Contributing

Found a mismatch between the docs and the real API? Built an integration others could reuse? PRs are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Please **never commit credentials or personal data**.

⭐ If this saved you time, star the repo so other developers can find it.

## Disclaimer and license

This is an **independent, community-maintained** project. It is **not affiliated with, endorsed by, or supported by Hangzhou Hikvision Digital Technology Co., Ltd.** "Hikvision", "Hik-Connect", "Hik-Partner Pro" and related names are trademarks of their respective owners. The docs are based on Hikvision's public developer guides (OpenAPI V2.15.500, Network SDK V3.0.0) and on hands-on integration work. Always check behaviour against your own account and the latest official documentation.

The original documentation and code in this repository are released under the [MIT License](LICENSE). Hikvision's own documents and SDK binaries remain the property of Hikvision and are subject to its terms.
