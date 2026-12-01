<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.1. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# System-Related Services

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.1. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/platform/v1/token/get`](#post-api-hccgw-platform-v1-token-get) | Get the authentication token for calling the development platform via appkey(AK) and appSecret(SK) verification. |
| GET | [`/api/hccgw/platform/v1/systemproperties`](#get-api-hccgw-platform-v1-systemproperties) | Get the Hik Connect for Teams platform information. |
| GET | [`/api/hccgw/platform/v1/servicepackage`](#get-api-hccgw-platform-v1-servicepackage) | Get the package usage information (package type, total purchases, etc.) of the Hik Connect for Teams platform where the current user is logged in. |
| GET | [`/api/hccgw/platform/v1/streamtoken/get`](#get-api-hccgw-platform-v1-streamtoken-get) | Get the Hik-Connect streaming token via the current account, and stream via Hik-Connect SDK according to the information returned by the API. |
| POST | [`/api/hccgw/platform/v1/users/get`](#post-api-hccgw-platform-v1-users-get) | Get the system user list via the current account. |

---

## Get Token

<a id="post-api-hccgw-platform-v1-token-get"></a>

### POST /api/hccgw/platform/v1/token/get

Get the authentication token for calling the development platform via appkey(AK) and appSecret(SK) verification.

**Request URL:** `{areaDomain}/api/hccgw/platform/v1/token/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Content-Type` | Req. | String | Header | Only application/json is supported. |
| `appKey` | Req. | String | Body | appkey(AK). The maximum length is 64. |
| `secretKey` | Req. | Number | Body | appSecret(SK). The maximum length is 64. |

#### Request example

```json
{
  "appKey": "cewm9w0qjhv3i290uufnyxzp25l6ym7e",
  "secretKey": "s77w0ckmlyetp2lhfqw8p8zgm23pkpw7"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

#### Response example

```jsonc
{
"data": {
"accessToken": "hcc.vh5hb9q495qjjei71g3pdmrjslo5wyti",
"expireTime": 1655193135,
"userId": "8a7485aa7f209dd5017f2141adff0019"
"areaDomain": "https://isgp.hikcentralconnect.com"
},
"errorCode": "0"
}
```

---

## System Operation

<a id="get-api-hccgw-platform-v1-systemproperties"></a>

### GET /api/hccgw/platform/v1/systemproperties

Get the Hik Connect for Teams platform information.

**Request URL:** `{areaDomain}/api/hccgw/platform/v1/systemproperties`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Token` | Req. | String | The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |
| `-systemGUID` | Opt. | String | System ID. The maximum length is 64. |

#### Response example

```json
{
  "data": {
    "systemGUID": "fe436da09dca4e46996c1178f06c7911"
  },
  "errorCode": "0"
}
```

<a id="get-api-hccgw-platform-v1-servicepackage"></a>

### GET /api/hccgw/platform/v1/servicepackage

Get the package usage information (package type, total purchases, etc.) of the Hik Connect for Teams platform where the current user is logged in.

**Request URL:** `{areaDomain}/api/hccgw/platform/v1/servicepackage`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `packageOverview` | Opt. | PackageOverview | The package overview. |
| `packageDetails` | Opt. | PackageDetails | The package details. |

#### Response example

```json
{
  "data": {
    "packageOverview": {
      "servicePackageOverview": [
        {
          "serviceType": "serviceVideo",
          "packageType": "3",
          "usingAmount": "18",
          "remainingAmount": "92",
          "totalAmount": "110",
          "lastExpiredTime": "1655697132000",
          "packageStatus": 2,
          "cloudStorage": {
            "usingAmountFor7Days": "0",
            "usingAmountFor30Days": "2",
            "remainingAmount": "6"
          }
        },
        {
          "serviceType": "serviceVehicle",
          "packageType": "1",
          "usingAmount": "9",
          "remainingAmount": "1",
          "totalAmount": "10",
          "lastExpiredTime": "4102329600000",
          "packageStatus": 0
        }
      ]
    },
    "packageDetails": {
      "servicePackage": [
        {
          "serviceType": "serviceVideo",
          "packageType": "3",
          "activationTime": "1645243200000",
          "expiredTime": "1655697132000",
          "cloudStorage": []
        },
        {
          "serviceType": "serviceVideo",
          "packageType": "3",
          "activationTime": "1647834732000",
          "expiredTime": "1655783532000",
          "cloudStorage": []
        },
        {
          "serviceType": "serviceVideo",
          "packageType": "1",
          "activationTime": "1645530404870",
          "expiredTime": "7257916800000",
          "cloudStorage": []
        },
        {
          "serviceType": "serviceVehicle",
          "packageType": "1",
          "activationTime": "1645530404870",
          "expiredTime": "7257916800000"
        }
      ]
    }
  },
  "errorCode": "0"
}
```

<a id="get-api-hccgw-platform-v1-streamtoken-get"></a>

### GET /api/hccgw/platform/v1/streamtoken/get

Get the Hik-Connect streaming token via the current account, and stream via Hik-Connect SDK according to the information returned by the API.

**Request URL:** `{areaDomain}/api/hccgw/platform/v1/streamtoken/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `appKey` | Opt. | String | Hik-Connect account appkey. The maximum length is 64. |
| `appToken` | Opt. | String | Hik-Connect streaming token. The maximum length is 64. |

#### Response example

```json
{
  "data": {
    "appKey": "ceec5568a64916c72dbeb75f2c6bb3ef",
    "appToken": "at.5rmgt7658l535evhapzn3h4b370yxhft-4u9zipalvq-14f9b7j-vuvcag8hn",
    "streamAreaDomain": "https://isgpopen.ezvizlife.com",
    "expireTime": "1655719632454"
  },
  "errorCode": "0"
}
```

#### Notes

- The validity period of the token is 7 days, within which you can call this API repeatedly to refresh the token so that the remaining validity period will be restored to 7 days again. streamAreaDomai n Opt. String Hik-Connect domain name. expireTime Opt. String Expiry time. The maximum length is 16.

<a id="post-api-hccgw-platform-v1-users-get"></a>

### POST /api/hccgw/platform/v1/users/get

Get the system user list via the current account. The user list obtained can be used in alarm rule configuration.

**Request URL:** `{areaDomain}/api/hccgw/platform/v1/users/get`

#### Request parameters

| Parameter | Req. | Type | In | Description |
|---|---|---|---|---|
| `Token` | Req. | String | Header | The maximum length is 64. |
| `pageIndex` | Req. | Integer | Body | The current page. |
| `pageSize` | Req. | Integer | Body | Number of records on each page. |

#### Request example

```json
{
  "pageIndex": 1,
  "pageSize": 10
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned by the successful request. See details in the data Object Description below. |

**data Object Description**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `totalCount` | — | Integer | Number of total pages. |
| `pageIndex` | — | Integer | The current page. |
| `pageSize` | — | Integer | Number of records on each page. |
| `user` | — | User [] | User information. |

#### Response example

```json
{
  "data": {
    "totalCount": 5,
    "pageIndex": 1,
    "pageSize": 10,
    "user": [
      {
        "id": "8a74899f82157836018215dc643d037f",
        "name": "22"
      },
      {
        "id": "8a74899f82157836018215b5c7aa0377",
        "name": "11"
      },
      {
        "id": "8a748b0d82142e4f0182150971c10369",
        "name": "222333"
      },
      {
        "id": "8a748b3181a510aa0181a53fef2e1210",
        "name": "lmklmk"
      },
      {
        "id": "8a7489d68161eaf9018161f84bb70004",
        "name": "abc"
      }
    ]
  },
  "errorCode": "0"
}
```

