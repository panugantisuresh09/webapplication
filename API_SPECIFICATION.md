# NexCart Commerce Platform API Specification

**Status:** Frontend integration contract for the local API.

## 1. Overview

- **API base URL:** `http://localhost:3000/api/v1`
- **Angular development URL:** `/api/v1` (proxied to the API at `localhost:3000`)
- **Format:** JSON for requests and responses; CSV for exports.
- **Timestamps:** ISO-8601 UTC, for example `2026-12-27T15:00:00Z`.
- **Currency:** Include an ISO 4217 currency code, such as `USD`.
- **Authentication:** Use a secure server-managed session. Protect every admin endpoint with authentication and server-side permission checks.

### Conventions

- Use `200` for success, `201` for created, `204` for success with no response body, `400` for invalid input, `401` for unauthenticated, `403` for unauthorized, `404` for missing records, and `409` for conflicts.
- List endpoints should support pagination, filtering, and sorting.
- Validate all input on the server. Never trust permissions, prices, totals, or status changes sent by the browser.

### Paginated response

```json
{
  "data": [],
  "page": 1,
  "pageSize": 25,
  "total": 0
}
```

### Error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      {
        "field": "email",
        "message": "Enter a valid email address."
      }
    ]
  }
}
```

## 2. Authentication and current user

These endpoints replace the current demo login. The frontend must not verify credentials itself.

| Method | Endpoint                | Purpose                                       |
| ------ | ----------------------- | --------------------------------------------- |
| `POST` | `/auth/login`           | Sign in                                       |
| `POST` | `/auth/refresh`         | Renew the session, if refresh tokens are used |
| `POST` | `/auth/logout`          | End the session                               |
| `GET`  | `/auth/me`              | Get the signed-in user and permissions        |
| `POST` | `/auth/forgot-password` | Request a password-reset link                 |
| `POST` | `/auth/reset-password`  | Set a new password                            |

### `POST /auth/login`

Request:

```json
{
  "email": "admin@commerce.com",
  "password": "user-entered-password",
  "rememberMe": false
}
```

Successful response:

```json
{
  "user": {
    "id": "usr_123",
    "name": "Platform Owner",
    "email": "admin@commerce.com",
    "role": "platform_admin",
    "permissions": [
      "dashboard:read",
      "vendors:read",
      "vendors:write",
      "products:read",
      "products:write",
      "orders:read",
      "orders:write",
      "finance:read",
      "finance:write"
    ]
  },
  "expiresAt": "2026-12-27T15:00:00Z"
}
```

The server should set the session or refresh token in a `Secure`, `HttpOnly`, `SameSite` cookie. Do not store long-lived authentication tokens in browser local storage. If cookie authentication is used, protect state-changing requests against CSRF.

Invalid credentials should return `401` with a generic message:

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email or password is incorrect."
  }
}
```

### `POST /auth/refresh`

Refreshes the session using the refresh cookie.

```json
{
  "expiresAt": "2026-12-27T16:00:00Z"
}
```

### `POST /auth/logout`

Revoke the current session, clear its cookies, and return `204 No Content`.

### `GET /auth/me`

```json
{
  "user": {
    "id": "usr_123",
    "name": "Platform Owner",
    "email": "admin@commerce.com",
    "role": "platform_admin",
    "permissions": ["vendors:read", "products:write", "orders:read", "finance:read"]
  }
}
```

### Password reset

`POST /auth/forgot-password` request:

```json
{
  "email": "admin@commerce.com"
}
```

Return a generic success response whether or not the email exists, so the endpoint does not reveal registered accounts.

`POST /auth/reset-password` request:

```json
{
  "token": "single-use-reset-token",
  "newPassword": "new-user-chosen-password"
}
```

The reset email should link to the frontend route `/reset-password?token=<single-use-reset-token>`.

## 3. Dashboard

| Method | Endpoint                                           | Purpose                                  |
| ------ | -------------------------------------------------- | ---------------------------------------- |
| `GET`  | `/dashboard/summary?from=2026-12-01&to=2026-12-27` | Get dashboard totals and recent activity |

Example response:

```json
{
  "salesGmv": 2480000,
  "currency": "USD",
  "commissionRevenue": 198400,
  "activeVendors": 1284,
  "catalogProducts": 5210,
  "recentOrders": [
    {
      "id": "ord_1001",
      "customerName": "Taylor Lee",
      "total": 129.99,
      "currency": "USD",
      "status": "confirmed",
      "createdAt": "2026-12-27T12:15:00Z"
    }
  ],
  "recentSettlements": [
    {
      "id": "set_3001",
      "vendorName": "Northwind Goods",
      "commission": 25.6,
      "currency": "USD",
      "status": "paid",
      "createdAt": "2026-12-26T09:00:00Z"
    }
  ]
}
```

The backend should calculate dashboard totals from real records. The frontend should not download every record just to calculate summary values.

## 4. Vendors

Vendor records should represent actual marketplace vendors, not user records mapped from a demo API.

| Method  | Endpoint                                                          | Purpose                                   |
| ------- | ----------------------------------------------------------------- | ----------------------------------------- |
| `GET`   | `/vendors?page=1&pageSize=25&search=&status=&verificationStatus=` | List and filter vendors                   |
| `POST`  | `/vendors`                                                        | Start vendor onboarding                   |
| `GET`   | `/vendors/{vendorId}`                                             | Get vendor details                        |
| `PATCH` | `/vendors/{vendorId}`                                             | Update vendor profile                     |
| `PATCH` | `/vendors/{vendorId}/verification`                                | Approve or reject verification            |
| `PATCH` | `/vendors/{vendorId}/status`                                      | Activate, suspend, or deactivate a vendor |

### `POST /vendors`

Request:

```json
{
  "businessName": "Northwind Goods",
  "contactName": "Taylor Lee",
  "email": "taylor@example.com",
  "category": "Home",
  "address": {
    "country": "US",
    "region": "California",
    "city": "San Francisco"
  }
}
```

Example vendor response:

```json
{
  "id": "ven_123",
  "businessName": "Northwind Goods",
  "contactName": "Taylor Lee",
  "email": "taylor@example.com",
  "category": "Home",
  "address": {
    "country": "US",
    "region": "California",
    "city": "San Francisco"
  },
  "gmv": 12450.75,
  "currency": "USD",
  "verificationStatus": "pending",
  "status": "active",
  "createdAt": "2026-12-27T12:15:00Z",
  "updatedAt": "2026-12-27T12:15:00Z"
}
```

Suggested verification statuses: `pending`, `verified`, `rejected`.  
Suggested account statuses: `active`, `suspended`, `inactive`.

### Update verification

`PATCH /vendors/{vendorId}/verification` request:

```json
{
  "status": "verified",
  "reason": "Required business documents approved."
}
```

Record the administrator and timestamp for each review. Calculate GMV from real orders.

## 5. Catalog and inventory

| Method   | Endpoint                                                           | Purpose                          |
| -------- | ------------------------------------------------------------------ | -------------------------------- |
| `GET`    | `/products?page=1&pageSize=25&search=&category=&status=&vendorId=` | List and filter products         |
| `POST`   | `/products`                                                        | Add a product                    |
| `GET`    | `/products/{productId}`                                            | Get product details              |
| `PATCH`  | `/products/{productId}`                                            | Update product details or status |
| `DELETE` | `/products/{productId}`                                            | Archive or remove a product      |
| `PATCH`  | `/products/{productId}/inventory`                                  | Adjust stock                     |

### `POST /products`

Request:

```json
{
  "vendorId": "ven_123",
  "sku": "NW-1001",
  "title": "Desk Lamp",
  "description": "Adjustable LED desk lamp",
  "categoryId": "cat_home",
  "brand": "Northwind",
  "price": 49.99,
  "currency": "USD",
  "inventory": 120
}
```

Example product response:

```json
{
  "id": "prd_456",
  "vendorId": "ven_123",
  "sku": "NW-1001",
  "title": "Desk Lamp",
  "description": "Adjustable LED desk lamp",
  "categoryId": "cat_home",
  "brand": "Northwind",
  "price": 49.99,
  "currency": "USD",
  "inventory": 120,
  "status": "pending",
  "createdAt": "2026-12-27T12:15:00Z",
  "updatedAt": "2026-12-27T12:15:00Z"
}
```

Suggested product statuses: `pending`, `approved`, `rejected`, `archived`.

### Adjust inventory

`PATCH /products/{productId}/inventory` request:

```json
{
  "adjustment": -2,
  "reason": "Damaged items",
  "reference": "INV-ADJ-1002"
}
```

Validate stock changes and retain an inventory adjustment history.

## 6. Orders and fulfillment

| Method  | Endpoint                                               | Purpose                               |
| ------- | ------------------------------------------------------ | ------------------------------------- |
| `GET`   | `/orders?page=1&pageSize=25&status=&from=&to=&search=` | List and filter orders                |
| `GET`   | `/orders/{orderId}`                                    | Get order details, items, and history |
| `PATCH` | `/orders/{orderId}/status`                             | Change an allowed order status        |
| `POST`  | `/orders/{orderId}/shipments`                          | Record shipment and tracking details  |
| `POST`  | `/orders/{orderId}/cancel`                             | Cancel an order, if permitted         |
| `POST`  | `/orders/{orderId}/returns`                            | Start a return                        |
| `GET`   | `/orders/export?from=&to=&status=`                     | Export matching orders as CSV         |

Example order response:

```json
{
  "id": "ord_1001",
  "customer": {
    "id": "cus_789",
    "name": "Taylor Lee",
    "email": "taylor@example.com"
  },
  "items": [
    {
      "productId": "prd_456",
      "vendorId": "ven_123",
      "title": "Desk Lamp",
      "sku": "NW-1001",
      "quantity": 2,
      "unitPrice": 49.99,
      "lineTotal": 99.98,
      "currency": "USD"
    }
  ],
  "subtotal": 99.98,
  "tax": 8.0,
  "shipping": 5.0,
  "total": 112.98,
  "currency": "USD",
  "status": "confirmed",
  "createdAt": "2026-12-27T12:15:00Z",
  "shipments": [],
  "statusHistory": []
}
```

Suggested order statuses: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`, `returned`.

### Change order status

`PATCH /orders/{orderId}/status` request:

```json
{
  "status": "processing",
  "reason": "Order accepted for fulfillment."
}
```

Reject invalid status transitions and record who made each change.

### Add a shipment

`POST /orders/{orderId}/shipments` request:

```json
{
  "carrier": "Example Carrier",
  "trackingNumber": "TRACK-123456",
  "shippedAt": "2026-12-27T14:00:00Z"
}
```

## 7. Finance, commissions, and settlements

| Method  | Endpoint                                                      | Purpose                            |
| ------- | ------------------------------------------------------------- | ---------------------------------- |
| `GET`   | `/settlements?page=1&pageSize=25&vendorId=&status=&from=&to=` | List and filter settlements        |
| `GET`   | `/settlements/{settlementId}`                                 | Get settlement details             |
| `POST`  | `/settlements`                                                | Generate a settlement for a period |
| `POST`  | `/settlements/{settlementId}/payout`                          | Initiate or record a payout        |
| `GET`   | `/settlements/export?from=&to=&status=`                       | Export settlements as CSV          |
| `GET`   | `/commission-rules`                                           | Get commission configuration       |
| `PATCH` | `/commission-rules/{ruleId}`                                  | Update a commission rule           |

Example settlement response:

```json
{
  "id": "set_3001",
  "vendorId": "ven_123",
  "vendorName": "Northwind Goods",
  "periodStart": "2026-12-01",
  "periodEnd": "2026-12-27",
  "grossSales": 1000.0,
  "refunds": 20.0,
  "adjustments": 0.0,
  "commissionRate": 8,
  "commission": 78.4,
  "payout": 901.6,
  "currency": "USD",
  "status": "pending",
  "createdAt": "2026-12-27T12:15:00Z",
  "paidAt": null
}
```

Suggested settlement statuses: `pending`, `processing`, `paid`, `failed`, `cancelled`.

### Generate a settlement

`POST /settlements` request:

```json
{
  "vendorId": "ven_123",
  "periodStart": "2026-12-01",
  "periodEnd": "2026-12-27"
}
```

### Initiate a payout

`POST /settlements/{settlementId}/payout` request:

```json
{
  "idempotencyKey": "unique-client-generated-request-id"
}
```

Payouts should require a specific permission, be auditable, and prevent duplicate processing. Financial totals and commission calculations must be performed by the backend.

### Update a commission rule

`PATCH /commission-rules/{ruleId}` request:

```json
{
  "rate": 8,
  "effectiveFrom": "2027-01-01",
  "vendorId": "ven_123"
}
```

## 8. Optional notifications

The interface has a notification icon, but it does not currently have notification behavior. If notifications are implemented, use:

| Method  | Endpoint                                             | Purpose                        |
| ------- | ---------------------------------------------------- | ------------------------------ |
| `GET`   | `/notifications?page=1&pageSize=20&unreadOnly=false` | List notifications             |
| `PATCH` | `/notifications/{notificationId}/read`               | Mark one notification as read  |
| `POST`  | `/notifications/read-all`                            | Mark all notifications as read |

These are proposed optional routes; the current local API responds `404` for `/notifications`, so the frontend does not call them.

## 9. Authorization and audit

Example roles:

- `platform_admin`: platform-wide administration.
- `finance_admin`: finance and payout operations.
- `support_agent`: read vendors and orders; limited support actions.
- `vendor_user`: access only to their own vendor account and records.

The backend should:

- Check permissions on every protected endpoint.
- Restrict vendor users to their own vendor’s data.
- Keep audit records for login failures, vendor verification, product approval, order status changes, commission changes, and payouts.
- Rate-limit login and password-reset requests.
- Avoid returning sensitive payment, password, or token data in API responses.

## 10. Recommended implementation order

1. Implement authentication, session handling, and `GET /auth/me`.
2. Implement paginated vendor, product, and order list APIs.
3. Implement `GET /dashboard/summary` and settlement list APIs.
4. Connect UI actions to vendor, product, order, and finance APIs.
5. Add exports, returns, shipment tracking, notifications, and payout workflows as those features are built.

## Important note about the current app

The Angular app calls the local API rather than DummyJSON. During `ng serve`, requests to `/api/v1` are proxied to `http://localhost:3000/api/v1`, so the browser uses the same origin for API calls and cookie-based authentication. For production, configure the web server to proxy `/api` to the backend or configure backend CORS to allow the deployed frontend origin with credentials.

The frontend does not contain login credentials. The backend must own authentication, authorization, business rules, and persistent data.
