# Bond Trader API Documentation

## 1. Overview

This document describes the API endpoints used by the Bond Trader frontend. It covers deal discovery, deal/group/tranche metadata, balances schedules, cashflow execution, prepayment formulas, and waterfall formulas.

## 2. Base URLs

The React application is configured with:

```text
http://20.41.220.186/REMIC/api/api
```

The frontend's logical endpoints begin with `/api`. The `/api` prefix is removed before combining it with the base URL.

### URL examples

| Logical frontend path | Actual request URL |
|---|---|
| `/api/deals` | `http://20.41.220.186/REMIC/api/api/deals` |
| `/api/deal/5502OC/groups` | `http://20.41.220.186/REMIC/api/api/deal/5502OC/groups` |
| `/api/cashflow/formulas/monthly-interest-universal` | `http://20.41.220.186/REMIC/api/api/cashflow/formulas/monthly-interest-universal` |

> `Content-Type: application/json` is used for POST requests.
> `Accept: application/json` is used for both GET and POST requests.

## 3. Standard conventions

### Path parameters

- `dealId` or `deal`: Deal identifier, such as `5502OC`.
- `groupNumber` or `group`: Group identifier, such as `1` or `2`.
- `className`: Tranche/class identifier, such as `A1`, `A2`, or `Z`.

### JSON conventions

- Percent values are normally sent as percentages, for example `5.5` rather than `0.055`, unless an endpoint explicitly says the field is a fraction.
- Month-count values are integers.
- Money values are numbers and should not include currency symbols or commas.
- Missing or invalid optional values should be sent as `null` or omitted where possible.
- Date strings should use `YYYY-MM-DD` unless the API documents another format.

### Standard error response

```json
{
  "detail": "The requested resource was not found"
}
```

Alternate implementations may return:

```json
{
  "message": "Invalid request parameters"
}
```

Common HTTP statuses:

- `200 OK`: Request succeeded.
- `400 Bad Request`: Required or invalid JSON/query parameters.
- `404 Not Found`: Deal, group, class, or endpoint was not found.
- `422 Unprocessable Entity`: Parameter type or validation failed.
- `500 Internal Server Error`: Calculation or server failure.

## 4. Deal and metadata endpoints

---

## 4.1 List deals

### Request

```http
GET /api/deals
```

### Parameters

No parameters.

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/deals
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/deals
Accept: application/json
```

### Sample response

```json
[
  {
    "deal_id": "5502OC",
    "series_name": "Example REMIC Series",
    "group_count": 3
  },
  {
    "deal_id": "1234XY",
    "series_name": "Second Example Series",
    "group_count": 2
  }
]
```

The alternate frontend fallback is:

```http
GET /api/db/deals
```

### Alternate example 1

```http
GET http://20.41.220.186/REMIC/api/api/db/deals
```

### Alternate example 2

```http
GET http://20.41.220.186/REMIC/api/api/db/deals
```

---

## 4.2 List groups for a deal

### Request

```http
GET /api/deal/{dealId}/groups
```

### Path parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `dealId` | string | Yes | Deal identifier. |

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/deal/5502OC/groups
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/deal/1234XY/groups
Accept: application/json
```

### Sample response

```json
[
  {
    "deal_id": "5502OC",
    "group_number": 1,
    "group_collat_size": 100000000,
    "pricing_prepay_speed": 100
  },
  {
    "deal_id": "5502OC",
    "group_number": 2,
    "group_collat_size": 75000000,
    "pricing_prepay_speed": 150
  }
]
```

---

## 4.3 List tranches in a group

### Request

```http
GET /api/deal/{dealId}/group/{groupNumber}/tranches
```

### Path parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `dealId` | string | Yes | Deal identifier. |
| `groupNumber` | string or integer | Yes | Group identifier. |

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/deal/5502OC/group/1/tranches
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/deal/1234XY/group/2/tranches
Accept: application/json
```

### Sample response

```json
[
  {
    "tranche_name": "A1",
    "group_number": 1,
    "balance": 5000000,
    "orig_bal": 6000000,
    "coupon_pct": 5.25,
    "prin_type": "PAC",
    "int_type": "FIXED"
  },
  {
    "tranche_name": "Z",
    "group_number": 1,
    "balance": 800000,
    "orig_bal": 800000,
    "coupon_pct": 4.75,
    "prin_type": "ACCRUAL",
    "int_type": "Z"
  }
]
```

---

## 4.4 List collateral pools in a group

### Request

```http
GET /api/deal/{dealId}/group/{groupNumber}/pools
```

### Path parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `dealId` | string | Yes | Deal identifier. |
| `groupNumber` | string or integer | Yes | Group identifier. |

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/deal/5502OC/group/1/pools
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/deal/1234XY/group/2/pools
Accept: application/json
```

### Sample response

```json
[
  {
    "pool_id": "P1",
    "balance": 25000000,
    "wac_pct": 6.2,
    "net_rate_pct": 5.95,
    "remaining_term": 327
  }
]
```

---

## 4.5 List all tranches for a deal

### Request

```http
GET /api/db/deals/{dealId}/tranches
```

### Path parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `dealId` | string | Yes | Deal identifier. |

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/db/deals/5502OC/tranches
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/db/deals/1234XY/tranches
Accept: application/json
```

### Sample response

```json
[
  {
    "tranche_name": "A1",
    "group_number": 1,
    "orig_bal": "25,000,000.00",
    "balance": 24000000,
    "coupon_pct": 5.25,
    "prin_type": "PAC",
    "int_type": "FIXED"
  }
]
```

---

## 4.6 Get a class balances schedule

### Request

```http
GET /api/db/deals/{dealId}/balances-schedules?class_name={className}
```

### Parameters

| Name | Location | Type | Required | Description |
|---|---|---|---|---|
| `dealId` | Path | string | Yes | Deal identifier. |
| `class_name` | Query | string | Yes | Exact tranche/class name. |

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/db/deals/5502OC/balances-schedules?class_name=A1
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/db/deals/1234XY/balances-schedules?class_name=Z
Accept: application/json
```

### Sample response

```json
[
  {
    "month_index": 0,
    "class_name": "A1",
    "payment_date": "2025-01-25",
    "targeted_balance": 5000000
  },
  {
    "month_index": 1,
    "class_name": "A1",
    "payment_date": "2025-02-25",
    "targeted_balance": 4950000
  }
]
```

### Alternate fallback request

```http
GET /api/prepayment/targeted-balances?deal={dealId}&class={className}
```

#### Alternate example 1

```http
GET http://20.41.220.186/REMIC/api/api/prepayment/targeted-balances?deal=5502OC&class=A1
```

#### Alternate example 2

```http
GET http://20.41.220.186/REMIC/api/api/prepayment/targeted-balances?deal=1234XY&class=Z
```

The alternate response may return the schedule inside a `schedule` array:

```json
{
  "schedule": [
    {
      "month_index": 0,
      "payment_date": "2025-01-25",
      "targeted_balance": 5000000
    }
  ]
}
```

---

## 4.7 Get balances-schedule summary

### Request

```http
GET /api/db/deals/{dealId}/balances-schedules/summary
```

### Path parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `dealId` | string | Yes | Deal identifier. |

### Body

No request body.

### Example 1

```http
GET http://20.41.220.186/REMIC/api/api/db/deals/5502OC/balances-schedules/summary
Accept: application/json
```

### Example 2

```http
GET http://20.41.220.186/REMIC/api/api/db/deals/1234XY/balances-schedules/summary
Accept: application/json
```

### Sample response

```json
{
  "classes": ["A1", "A2", "Z"],
  "groups": ["1", "2"],
  "schedules": [
    {
      "class_name": "A1",
      "schedule_name": "A1 PAC Schedule"
    }
  ]
}
```

## 5. Projection endpoints

---

## 5.1 Run cashflow projection

### Request

```http
POST /api/cashflow/run
```

### Body

```json
{
  "deal": "5502OC",
  "group": 1,
  "psa": 100,
  "mode": "pricing",
  "months": 360
}
```

### Body parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `deal` | string | Yes | Deal identifier. |
| `group` | integer or string | Recommended | Group identifier. |
| `psa` | number | Recommended | PSA prepayment speed. |
| `mode` | string | Recommended | Pricing or projection mode. |
| `months` | integer | Recommended | Number of projection periods. |

### Example 1

```http
POST http://20.41.220.186/REMIC/api/api/cashflow/run
Content-Type: application/json
Accept: application/json
```

```json
{
  "deal": "5502OC",
  "group": 1,
  "psa": 100,
  "mode": "pricing",
  "months": 12
}
```

### Example 2

```http
POST http://20.41.220.186/REMIC/api/api/cashflow/run
Content-Type: application/json
Accept: application/json
```

```json
{
  "deal": "1234XY",
  "group": 2,
  "psa": 150,
  "mode": "pricing",
  "months": 360
}
```

### Sample response

```json
{
  "deal": "5502OC",
  "group": 1,
  "schedule": [
    {
      "month": 1,
      "payment_date": "2025-01-25",
      "beginning_bal": 25000000,
      "scheduled_prin": 85000,
      "prepayment": 42000,
      "total_principal": 127000,
      "interest": 125000,
      "ending_balance": 24873000,
      "smm": 0.005143
    }
  ]
}
```

---

## 5.2 Run schedule projection

This endpoint is used as a fallback when `/api/cashflow/run` fails.

### Request

```http
POST /api/schedule
```

### Body

```json
{
  "deal": "5502OC",
  "group": 1,
  "psa": 100,
  "mode": "pricing",
  "months": 12
}
```

### Example 1

```http
POST http://20.41.220.186/REMIC/api/api/schedule
Content-Type: application/json
Accept: application/json
```

```json
{
  "deal": "5502OC",
  "group": 1,
  "psa": 100,
  "mode": "pricing",
  "months": 1
}
```

### Example 2

```http
POST http://20.41.220.186/REMIC/api/api/schedule
Content-Type: application/json
Accept: application/json
```

```json
{
  "deal": "1234XY",
  "group": 2,
  "psa": 150,
  "mode": "pricing",
  "months": 360
}
```

### Sample response

```json
{
  "schedule": [
    {
      "month": 1,
      "beginning_bal": 25000000,
      "scheduled_prin": 85000,
      "prepayment": 42000,
      "total_principal": 127000,
      "interest": 125000,
      "ending_balance": 24873000
    }
  ]
}
```

## 6. Cashflow formula endpoints

---

## 6.1 Calculate monthly interest

### Request

```http
POST /api/cashflow/formulas/monthly-interest-universal
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `balance_prior` | number | Yes | Dollars | Beginning balance for the period. |
| `coupon_pct` | number | Yes | Percent | Annual coupon percentage. |

### Example 1

```json
{
  "balance_prior": 1000000,
  "coupon_pct": 5.5
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/cashflow/formulas/monthly-interest-universal
```

### Example 2

```json
{
  "balance_prior": 24000000,
  "coupon_pct": 5.25
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/cashflow/formulas/monthly-interest-universal
```

### Sample response

```json
{
  "formula": {
    "name": "Monthly Interest",
    "purpose": "Calculate monthly interest from prior balance and annual coupon"
  },
  "balance_prior": 1000000,
  "coupon_pct": 5.5,
  "monthly_interest": 4583.33
}
```

---

## 6.2 Reset a floating-rate coupon

### Request

```http
POST /api/cashflow/formulas/floating-rate-coupon-reset
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `sofr_pct` | number | Yes | Percent | Index value, such as SOFR. |
| `spread_pct` | number | Yes | Percent | Margin or spread. |
| `floor_pct` | number | Yes | Percent | Minimum coupon. |
| `cap_pct` | number | Yes | Percent | Maximum coupon. |

### Example 1

```json
{
  "sofr_pct": 4.5,
  "spread_pct": 0.45,
  "floor_pct": 0,
  "cap_pct": 10
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/cashflow/formulas/floating-rate-coupon-reset
```

### Example 2

```json
{
  "sofr_pct": 5.15,
  "spread_pct": 0.75,
  "floor_pct": 1,
  "cap_pct": 8.5
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/cashflow/formulas/floating-rate-coupon-reset
```

### Sample response

```json
{
  "raw_reset": 4.95,
  "coupon_pct": 4.95,
  "floor_applied": false,
  "cap_applied": false
}
```

---

## 6.3 Calculate accrued interest

### Request

```http
POST /api/cashflow/formulas/accrued-interest
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `coupon` | number | Yes | Percent | Annual coupon. |
| `days` | integer | Yes | Days | Number of accrued days. |

### Example 1

```json
{
  "coupon": 5.5,
  "days": 15
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/cashflow/formulas/accrued-interest
```

### Example 2

```json
{
  "coupon": 6.25,
  "days": 31
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/cashflow/formulas/accrued-interest
```

### Sample response

```json
{
  "coupon": 5.5,
  "days": 15,
  "accrual_fraction": 0.04109589,
  "accrued_interest": 0.2259
}
```

## 7. Prepayment formula endpoints

---

## 7.1 Convert CPR to SMM

### Request

```http
POST /api/prepayment/formulas/cpr-to-smm
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `cpr` | number | Yes | Fraction or percent | Annual prepayment rate. |
| `as_percent` | boolean | Yes | Boolean | Set `true` if `cpr` is a percentage such as `6`; set `false` if it is a fraction such as `0.06`. |

### Example 1

```json
{
  "cpr": 0.06,
  "as_percent": false
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/prepayment/formulas/cpr-to-smm
```

### Example 2

```json
{
  "cpr": 6,
  "as_percent": true
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/prepayment/formulas/cpr-to-smm
```

### Sample response

```json
{
  "cpr": 0.06,
  "smm": 0.005143
}
```

---

## 7.2 Calculate collateral scheduled principal

### Request

```http
POST /api/prepayment/formulas/scheduled-principal-collateral
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `balance` | number | Yes | Dollars | Balance in the preceding period. |
| `wac_pct` | number | Yes | Percent | Weighted-average gross coupon. |
| `remaining_term_months` | integer | Yes | Months | Remaining mortgage term. |

### Example 1

```json
{
  "balance": 1000000,
  "wac_pct": 6,
  "remaining_term_months": 360
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/prepayment/formulas/scheduled-principal-collateral
```

### Example 2

```json
{
  "balance": 25000000,
  "wac_pct": 6.2,
  "remaining_term_months": 327
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/prepayment/formulas/scheduled-principal-collateral
```

### Sample response

```json
{
  "interest": 125000,
  "scheduled_principal": 8494.56,
  "ending": 24991505.44
}
```

---

## 7.3 Calculate asset principal using SMM

### Request

```http
POST /api/prepayment/formulas/asset-principal-with-smm
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `beginning_balance` | number | Yes | Dollars | Beginning collateral balance. |
| `scheduled_principal` | number | Yes | Dollars | Scheduled principal from amortization. |
| `smm` | number | Yes | Fraction | Single monthly mortality rate. |

### Example 1

```json
{
  "beginning_balance": 1000000,
  "scheduled_principal": 1000,
  "smm": 0.005
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/prepayment/formulas/asset-principal-with-smm
```

### Example 2

```json
{
  "beginning_balance": 25000000,
  "scheduled_principal": 85000,
  "smm": 0.005143
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/prepayment/formulas/asset-principal-with-smm
```

### Sample response

```json
{
  "scheduled_principal": 85000,
  "prepayment": 128571.43,
  "total_principal": 213571.43,
  "ending_balance": 24786428.57
}
```

## 8. Waterfall formula endpoints

---

## 8.1 Calculate pass-through strip

### Request

```http
POST /api/waterfall/formulas/pass-through-strip
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `asset_principal` | number | Yes | Dollars | Principal available to distribute. |
| `share_pct` | number | Yes | Percent | Tranche share of available principal. |

### Example 1

```json
{
  "asset_principal": 1000000,
  "share_pct": 40
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/waterfall/formulas/pass-through-strip
```

### Example 2

```json
{
  "asset_principal": 213571.43,
  "share_pct": 62.5
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/waterfall/formulas/pass-through-strip
```

### Sample response

```json
{
  "asset_principal": 1000000,
  "share_pct": 40,
  "allocated_principal": 400000
}
```

---

## 8.2 Calculate sequential block principal

### Request

```http
POST /api/waterfall/formulas/sequential-block
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `asset_principal` | number | Yes | Dollars | Principal available to allocate. |
| `block_share_pct` | number | Yes | Percent | Percentage assigned to the block. |

### Example 1

```json
{
  "asset_principal": 1000000,
  "block_share_pct": 100
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/waterfall/formulas/sequential-block
```

### Example 2

```json
{
  "asset_principal": 213571.43,
  "block_share_pct": 75
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/waterfall/formulas/sequential-block
```

### Sample response

```json
{
  "asset_principal": 1000000,
  "block_share_pct": 100,
  "allocated_principal": 1000000
}
```

---

## 8.3 Calculate balance factor

### Request

```http
POST /api/waterfall/formulas/balance-factor
```

### Body

| Name | Type | Required | Unit | Description |
|---|---|---|---|---|
| `original_balance` | number | Yes | Dollars | Original tranche balance. |
| `factor` | number | Yes | Fraction | Current balance divided by original balance. |

### Example 1

```json
{
  "original_balance": 1000000,
  "factor": 0.95
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/waterfall/formulas/balance-factor
```

### Example 2

```json
{
  "original_balance": 6000000,
  "factor": 0.83333333
}
```

```text
Actual URL: http://20.41.220.186/REMIC/api/api/waterfall/formulas/balance-factor
```

### Sample response

```json
{
  "original_balance": 1000000,
  "factor": 0.95,
  "current_balance": 950000
}
```

## 9. Sample JavaScript usage

### GET request

```javascript
const baseUrl = "http://20.41.220.186/REMIC/api/api";

const response = await fetch(`${baseUrl}/deals`, {
  headers: {
    Accept: "application/json"
  }
});

if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}

const deals = await response.json();
```

### POST request

```javascript
const baseUrl = "http://20.41.220.186/REMIC/api/api";

const response = await fetch(`${baseUrl}/cashflow/formulas/monthly-interest-universal`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  },
  body: JSON.stringify({
    balance_prior: 1000000,
    coupon_pct: 5.5
  })
});

const result = await response.json();
```

## 10. Response data guidance

Because the API owns the calculation schemas, consumers should handle these response forms:

- Scalar values.
- Objects containing `formula`, `purpose`, or `name` metadata.
- Maps of named yield or rate values.
- Arrays of monthly projection rows.
- Arrays of deal, group, pool, tranche, or balances-schedule records.
- `{ "schedule": [...] }` for schedule-bearing responses.
- `{ "detail": "..." }` or `{ "message": "..." }` for errors.

Frontend code should use optional chaining and array/object checks because some endpoints may return a direct array while others wrap the array in an object.

## 11. CORS and deployment notes

The API currently uses an absolute HTTP origin. For browser use:

- An HTTPS frontend should not call an HTTP API due to mixed-content blocking.
- The API or nginx reverse proxy must allow the frontend origin.
- POST requests may trigger an `OPTIONS` preflight when they use `application/json`.
- Nginx or the backend must permit `GET`, `POST`, and `OPTIONS` methods.
- The recommended production setup is HTTPS and a same-origin `/api` reverse proxy.

```text
Recommended frontend origin: https://app.example.com
Recommended proxy route:        https://app.example.com/api
```

Example upstream mapping:

```nginx
location /api/ {
    proxy_pass http://20.41.220.186/REMIC/api/api/;
}
```
