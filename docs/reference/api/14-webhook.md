<!-- Generated from the Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.14. Regenerate with tools/pdf-to-docs rather than editing by hand. -->

# Webhook Related

> Source: Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04), section 5.14. All requests go to `{areaDomain}` (returned by [Get Token](01-system-related.md#post-api-hccgw-platform-v1-token-get)) with the header `Token: <accessToken>` and `Content-Type: application/json`. See [Authentication](../../guides/authentication.md).

## Endpoints

| Method | Path | Summary |
|---|---|---|
| POST | [`/api/hccgw/webhook/v1/config/query`](#post-api-hccgw-webhook-v1-config-query) | Get the message push configuration. |
| POST | [`/api/hccgw/webhook/v1/config/save`](#post-api-hccgw-webhook-v1-config-save) | Save message push configurations. |
| POST | [`/api/hccgw/webhook/v1/config/delete`](#post-api-hccgw-webhook-v1-config-delete) | Delete message push configurations. |

<a id="post-api-hccgw-webhook-v1-config-query"></a>

### POST /api/hccgw/webhook/v1/config/query

Get the message push configuration.

**Request URL:** `{areaDomain}/api/hccgw/webhook/v1/config/query`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |
| `Token` | Req. | String | Token. The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |
| `data` | Req. | Object | Data returned when the request succeeded. |
| `-callbackUrl` | Req. | String | Callback push URL. |
| `-retryTimes` | Req. | Integer | Retry times |
| `-retryDelay` | Req. | Long | Retry interval (millisecond). |

#### Response example

```json
{
  "data": {
    "callbackUrl": "https://xxx.com",
    "retryTimes": 3,
    "retryDelay": 1000
  },
  "errorCode": "0"
}
```

<a id="post-api-hccgw-webhook-v1-config-save"></a>

### POST /api/hccgw/webhook/v1/config/save

Save message push configurations. 
- Currently, only one Webhook configuration is allowed per account.
- Callback push URLs must use HTTPS protocol.
- After the retry attempts reached the limit, messages will be discarded and persisted for 1 month. Integrators can contact technical support to re-push the valid messages.
- Refer to Webhook Message Push for the detailed process of secret key signature configurations.

**Request URL:** `{areaDomain}/api/hccgw/webhook/v1/config/save`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |
| `Token` | Req. | String | Token. The maximum length is 64. |

**Request Body**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `callbackUrl` | Req. | String | Callback push address (must support both GET and POST requests, and require HTTPS protocol). The maximum length is 256 characters. |
| `retryTimes` | Opt. | Integer | Retry attempts. Range: [-1,5]. Default: 3. The value -1 indicates unlimited retries within 2 hours. |
| `retryDelay` | Opt. | Long | Retry interval (millisecond). |
| `signSecret` | Opt. | String | Secret key configuration for signatures (used for signing pushed information). Defaults to SecretKey (SK) if it is empty. The length is from 8 to 32 characters. Format: A combination of letters and digits. |

#### Request example

```json
{
  "callbackUrl": "https://xxx.com",
  "retryTimes": 3,
  "retryDelay": 1000,
  "signSecret": "xxxx"
}
```

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

<a id="post-api-hccgw-webhook-v1-config-delete"></a>

### POST /api/hccgw/webhook/v1/config/delete

Delete message push configurations.

**Request URL:** `{areaDomain}/api/hccgw/webhook/v1/config/delete`

#### Request parameters

**Request Header**

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `Content-Type` | Req. | String | Data format. Only "application/json" is supported. |
| `Token` | Req. | String | Token. The maximum length is 64. |

#### Response parameters

| Parameter | Req. | Type | Description |
|---|---|---|---|
| `errorCode` | Req. | String | Response status or error code: 0- succeeded, other codes-failed (refer to Status and Error Code for details). Each code can contain up to 32 characters. |

#### Response example

```json
{
  "errorCode": "0"
}
```

