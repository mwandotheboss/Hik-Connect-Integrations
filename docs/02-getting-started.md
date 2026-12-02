# 2. Getting started

This page takes you from nothing to a first successful API call in about 15 minutes, once you have your AK/SK.

> **Only want attendance SMS?** Skip this page and follow the step-by-step setup in [`services/attendance-sms`](../services/attendance-sms/README.md#setup-step-by-step). Its `hct:check` command does steps 3 and 4 for you.

**You need:**

- [ ] An HCT account with at least one device added (step 1)
- [ ] An AK and SK from Hikvision (step 2). Request these first, because they can take a few days
- [ ] A terminal with `curl` (macOS, Linux, Git Bash or WSL) or **Windows PowerShell**. Both are shown below

## Step 1: Get an HCT account and find your region

Register a Hik-Connect for Teams account, or have your installer hand over a site to you. Your account lives in one regional data centre:

| Region | HCT server address |
|---|---|
| Europe | `https://ieu-team.hikcentralconnect.com` |
| Singapore (Asia-Pacific) | `https://isgp-team.hikcentralconnect.com` |
| North America | `https://ius-team.hikcentralconnect.com` |
| South America | `https://isa-team.hikcentralconnect.com` |
| India | `https://iind-team.hikcentralconnect.com` |
| Russia | `https://team.hikcentralconnectru.com` |

> **Africa, the Middle East and other regions are not listed in the vendor guide.** Use the address of the HCT web portal you log in to, and confirm with Hikvision support. The token response also tells you the authoritative `areaDomain` for your account, so you can verify it on the first call.

## Step 2: Get your AK and SK

Ask Hikvision technical support (or your distributor) for OpenAPI access. Give them your HCT account. They issue:

- **AK**: `appKey`, up to 64 characters
- **SK**: `secretKey`, up to 64 characters

Store them in a secret manager or in environment variables, and never in source control or a mobile app. If they leak, ask support to rotate them.

```bash
# .env (never commit this file)
HCT_BASE_URL=https://ieu-team.hikcentralconnect.com
HCT_APP_KEY=your-ak
HCT_SECRET_KEY=your-sk
```

## Step 3: Get a token

**bash** (macOS, Linux, Git Bash, WSL):

```bash
HCT_BASE_URL=https://ieu-team.hikcentralconnect.com   # your region
HCT_APP_KEY=your-ak
HCT_SECRET_KEY=your-sk

curl -s -X POST "$HCT_BASE_URL/api/hccgw/platform/v1/token/get" \
  -H "Content-Type: application/json" \
  -d "{\"appKey\":\"$HCT_APP_KEY\",\"secretKey\":\"$HCT_SECRET_KEY\"}"
```

**Windows PowerShell:**

```powershell
$HctBaseUrl = "https://ieu-team.hikcentralconnect.com"   # your region
$body = @{ appKey = "your-ak"; secretKey = "your-sk" } | ConvertTo-Json
$t = Invoke-RestMethod -Method Post -Uri "$HctBaseUrl/api/hccgw/platform/v1/token/get" `
       -ContentType "application/json" -Body $body
$t | ConvertTo-Json            # show the response
$TOKEN = $t.data.accessToken
$AREA  = $t.data.areaDomain
```

Expected response:

```json
{
  "data": {
    "accessToken": "hcc.vh5hb9q495qjjei71g3pdmrjslo5wyti",
    "expireTime": 1655193135,
    "userId": "8a7485aa7f209dd5017f2141adff0019",
    "areaDomain": "https://isgp.hikcentralconnect.com"
  },
  "errorCode": "0"
}
```

Keep two values:

- `accessToken` goes in the `Token` header of every other request.
- `areaDomain` is the base URL for every other request. It can differ from the address you used for the token, so always use `areaDomain` from now on.

❌ **Non-zero `errorCode`, a timeout, or HTML instead of JSON?** See [Troubleshooting → Tokens and API calls](troubleshooting.md#tokens-and-api-calls).

## Step 4: Make your first call

**bash** (copy `accessToken` and `areaDomain` from the response above):

```bash
TOKEN=hcc.xxxx
AREA=https://isgp.hikcentralconnect.com

curl -s "$AREA/api/hccgw/platform/v1/systemproperties" \
  -H "Content-Type: application/json" \
  -H "Token: $TOKEN"
# {"data":{"systemGUID":"fe436da09dca4e46996c1178f06c7911"},"errorCode":"0"}

# List your devices
curl -s -X POST "$AREA/api/hccgw/resource/v1/devices/get" \
  -H "Content-Type: application/json" -H "Token: $TOKEN" \
  -d '{"pageIndex":1,"pageSize":50}'
```

**Windows PowerShell** (`$TOKEN` and `$AREA` are already set by step 3):

```powershell
$h = @{ Token = $TOKEN }
Invoke-RestMethod -Uri "$AREA/api/hccgw/platform/v1/systemproperties" -Headers $h -ContentType "application/json"

# List your devices
$devices = Invoke-RestMethod -Method Post -Uri "$AREA/api/hccgw/resource/v1/devices/get" -Headers $h `
             -ContentType "application/json" -Body '{"pageIndex":1,"pageSize":50}'
$devices.data.device | Format-Table name, serialNo, type, onlineStatus
```

✅ If `errorCode` is `"0"`, your integration works. Otherwise look the code up in [Error codes](reference/error-codes.md) or [Troubleshooting](troubleshooting.md).

## Step 5: Pick your path

| I want to... | Read |
|---|---|
| Understand tokens, rate limits and error handling properly | [Authentication and API conventions](guides/authentication.md) |
| React to card swipes, alarms or intercom calls | [Receiving events](guides/receiving-events.md), then [Webhooks](guides/webhooks.md) |
| **Send an SMS when staff check in or out** | [Use case: attendance SMS notifications](use-cases/attendance-sms-notifications.md) |
| Sync employees and credentials from HR | [People and access control](guides/people-and-access-control.md) |
| Show live video in my app | [Video](guides/video.md) and [Mobile SDKs](mobile/README.md) |
| Look up one endpoint | [API endpoint index](reference/api/README.md) |
| Fix an error or missing events | [Troubleshooting](troubleshooting.md) |

## Checklist before you go live

- [ ] AK/SK stored in a secret manager, not in code or in a client app
- [ ] One shared, auto-refreshing token per HCT account ([details](guides/authentication.md#token-lifecycle))
- [ ] Client-side throttle at ≤ 5 requests/second
- [ ] All HTTP calls have timeouts and retry with backoff on network errors and 5xx
- [ ] `errorCode` checked on every response, not just the HTTP status
- [ ] Event consumer is idempotent, because duplicates *will* happen ([details](guides/receiving-events.md#delivery-semantics))
- [ ] Webhook endpoint verifies `X-Hook-Signature` and the timestamp ([details](guides/webhooks.md))
- [ ] Logs never contain the SK, tokens or personal data you don't need
