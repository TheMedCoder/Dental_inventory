# Pharmacy Inventory API — Endpoints Reference

## Overview

NestJS REST API for pharmacy inventory management. Handles categories, materials, stock batches, movements, and alerts.

- **Database**: PostgreSQL via Prisma ORM
- **Validation**: Global `ValidationPipe` with whitelist, transform, and `forbidNonWhitelisted`
- **Auth**: User roles exist in the schema (ADMIN, PHARMACIST, VIEWER) but no guards are enforced yet. Stock mutation endpoints require an `x-user-id` header.

---

## Base URL

```
http://localhost:3000
```

---

## Categories

### `POST /categories`
Create a new category.

**Request Body**
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | Yes | Must be non-empty; unique |
| `nameAr` | string | No | Arabic name |
| `description` | string | No | |

**Response** `201` — Category object

---

### `GET /categories`
List all categories, with optional search.

**Query Parameters**
| Param | Type | Notes |
|-------|------|-------|
| `search` | string | Case-insensitive match on `name` |

**Response** `200` — `Category[]`

---

### `GET /categories/:id`
Get a single category by UUID.

**Response** `200` — Category object  
**Errors** `404` if not found

---

### `PATCH /categories/:id`
Partial update of a category.

**Request Body** — same fields as `POST /categories`, all optional

**Response** `200` — Updated Category object  
**Errors** `404` not found · `409` name already taken

---

### `DELETE /categories/:id`
Delete a category.

**Response** `204` No Content  
**Errors** `404` if not found

---

### Category Object Shape
```json
{
  "id": "uuid",
  "name": "string",
  "nameAr": "string | null",
  "description": "string | null",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

---

## Materials

### `POST /materials`
Create a new material.

**Request Body**
| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `name` | string | Yes | max 200 chars |
| `nameAr` | string | No | max 200 chars |
| `sku` | string | Yes | max 64 chars; unique |
| `barcode` | string | No | max 128 chars; unique |
| `categoryId` | string (UUID) | Yes | Must reference an existing category |
| `lowStockThresholdPct` | integer | No | 1–100; default `20` |
| `expiryWarningMonths` | integer | No | 1–60; default `6` |
| `idealMonthlyQuantity` | integer | No | min 0; default `0` |

**Response** `201` — Material object (includes `category`)  
**Errors** `409` duplicate SKU/barcode · `404` category not found

---

### `GET /materials`
List all materials, with optional filters.

**Query Parameters**
| Param | Type | Notes |
|-------|------|-------|
| `categoryId` | UUID | Filter by category |
| `search` | string | Case-insensitive search on `name`, `sku`, `barcode` |

**Response** `200` — `Material[]` sorted by `name` ascending (each includes `category`)

---

### `GET /materials/:id`
Get a single material by UUID.

**Response** `200` — Material object (includes `category`)  
**Errors** `404` if not found

---

### `PATCH /materials/:id`
Partial update of a material.

**Request Body** — same fields as `POST /materials`, all optional

**Response** `200` — Updated Material object (includes `category`)  
**Errors** `404` not found · `409` duplicate SKU/barcode

---

### `DELETE /materials/:id`
Delete a material.

**Response** `204` No Content  
**Errors** `404` if not found

---

### Material Object Shape
```json
{
  "id": "uuid",
  "name": "string",
  "nameAr": "string | null",
  "sku": "string",
  "barcode": "string | null",
  "categoryId": "uuid",
  "lowStockThresholdPct": 20,
  "expiryWarningMonths": 6,
  "idealMonthlyQuantity": 0,
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601",
  "category": { "...Category" }
}
```

---

## Stock

### `POST /stock/receive`
Receive a new stock batch. Creates the batch and records an `IN` movement atomically.

**Required Header**: `x-user-id: <UUID>` — ID of the user performing the action.

**Request Body**
| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `materialId` | UUID | Yes | Must reference an existing material |
| `batchNumber` | string | Yes | max 100 chars |
| `lotNumber` | string | Yes | max 64 chars |
| `productionDate` | ISO 8601 date | Yes | |
| `expiryDate` | ISO 8601 date | Yes | Must be after `productionDate` and in the future |
| `quantity` | integer | Yes | min 1 |
| `note` | string | No | max 255 chars |

**Response** `201` — StockBatch object  
**Errors**
- `400` missing `x-user-id` header
- `404` material not found
- `400` expiry date ≤ production date
- `400` expiry date is in the past

---

### `POST /stock/dispense`
Dispense stock from an existing batch. Decrements `quantityOnHand` and records an `OUT` movement atomically.

**Required Header**: `x-user-id: <UUID>`

**Request Body**
| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `batchId` | UUID | Yes | Must reference an existing batch |
| `quantity` | integer | Yes | min 1; must not exceed `quantityOnHand` |
| `note` | string | No | max 500 chars |

**Response** `200` — Updated StockBatch object  
**Errors**
- `400` missing `x-user-id` header
- `404` batch not found
- `400` quantity exceeds available stock
- `400` batch is expired

---

### `GET /materials/:id/batches`
List all non-empty batches for a material (`quantityOnHand > 0`), sorted by expiry date ascending (FEFO order).

**Path Parameter**: `id` — Material UUID

**Response** `200` — `StockBatch[]`

---

### StockBatch Object Shape
```json
{
  "id": "uuid",
  "materialId": "uuid",
  "batchNumber": "string",
  "lotNumber": "string",
  "productionDate": "ISO 8601",
  "expiryDate": "ISO 8601",
  "quantityOnHand": 100,
  "originalQuantity": 100,
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

---

## Alerts

### `GET /alerts/expiring`
Returns non-empty batches expiring within the material's `expiryWarningMonths` threshold (capped at 12 months from now). Sorted by expiry date ascending.

**Response** `200` — `StockBatch[]` each including a nested `material` object

---

### `GET /alerts/low-stock`
Returns materials whose total stock on hand is at or below their calculated low-stock threshold.

**Threshold formula**: `idealMonthlyQuantity × lowStockThresholdPct / 100`

Only materials with `idealMonthlyQuantity > 0` are evaluated.

**Response** `200`
```json
[
  {
    "material": { "...Material" },
    "totalOnHand": 5,
    "thresholdQty": 20,
    "isLow": true
  }
]
```

---

## Error Responses

All errors follow the standard NestJS exception format:

```json
{
  "statusCode": 404,
  "message": "Material not found",
  "error": "Not Found"
}
```

| Code | Meaning |
|------|---------|
| `400` | Bad request — invalid data, date logic violations, insufficient stock, or missing required header |
| `404` | Resource not found |
| `409` | Conflict — duplicate unique field (name, SKU, barcode, batch+lot) |

---

## Movement Types (Reference)

Stock movements are recorded automatically on receive/dispense operations. Types defined in the schema:

| Type | Trigger |
|------|---------|
| `IN` | `POST /stock/receive` |
| `OUT` | `POST /stock/dispense` |
| `ADJUSTMENT` | Not yet exposed via API |
| `WRITE_OFF` | Not yet exposed via API |
