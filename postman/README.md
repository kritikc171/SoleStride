# SoleStride – Postman API Testing Guide

This folder contains a complete, production-safe Postman Collection (v2.1) and Environment for testing the **SoleStride** MERN e-commerce backend (`https://solestride-zylm.onrender.com/api`).

## Files Included

- `SoleStride_API_Collection.json` — Collection named **SoleStride – Complete API Testing Collection** (56 requests, 121 automated test assertions)
- `SoleStride_Environment.json` — Environment named **SoleStride – Environment**
- `README.md` — Setup, execution, safety, and troubleshooting guide

---

## Safety Architecture: Production-Safe vs. Mutating Tests

Because SoleStride is already deployed and live on Render + MongoDB Atlas, the collection is split into two top-level folders:

1. **Group 1 - Production-Safe Tests (Read-Only)** (28 requests)
   - Performs only read-only `GET` requests and negative/validation checks that return early (`401`, `403`, `404`, `500`) before writing to MongoDB.
   - Safe to run via Postman Collection Runner against `https://solestride-zylm.onrender.com`.

2. **Group 2 - Mutating Tests (Manual Execution Only)** (28 requests)
   - Includes requests that write to MongoDB or disk: user registration, valid login (`ActivityLog` write), cart modifications, order placement (decrements `Product.stock`), product creation/updates/deletion, order status updates, and image uploads.
   - **Built-in Safety Guard**: Group 2 has a folder-level Pre-request Script that blocks execution unless `allowMutatingTests` is explicitly set to `"true"` in your active Postman environment. By default, `allowMutatingTests` is `"false"` so accidental collection-wide runs cannot trigger database writes.

---

## 1. How to Import the Collection into Postman

1. Open **Postman** (Desktop or Web).
2. Click **Import** in the top-left sidebar.
3. Drag and drop `SoleStride_API_Collection.json` (or click **Files** and select it from the `postman/` folder).
4. Confirm **SoleStride – Complete API Testing Collection** appears under **Collections**.

## 2. How to Import the Environment

1. Click **Import** again (or go to **Environments** -> **Import**).
2. Select `SoleStride_Environment.json` from the `postman/` folder.
3. Confirm **SoleStride – Environment** appears under **Environments**.

## 3. How to Select the Correct Environment

1. Look at the **Environment selector** dropdown in the top-right corner of Postman (next to the eye icon).
2. Change it from **No Environment** to **SoleStride – Environment**.
3. Click the **eye icon** (Environment quick look) to verify `baseUrl` is `https://solestride-zylm.onrender.com` and `apiUrl` is `{{baseUrl}}/api`.

## 4. How to Configure Test Credentials

No real credentials, passwords, or secrets are stored in `SoleStride_Environment.json`. Before running authenticated tests:

1. Open **Environments** -> **SoleStride – Environment**.
2. Set the **Current Value** (keep secrets out of shared/committed files) for:
   - `testEmail`: Email of a dedicated non-production/test customer account.
   - `testPassword`: Password for that test customer account (replaces `REPLACE_WITH_TEST_PASSWORD`).
   - `adminEmail`: Email of your dedicated admin account (for local/staging or authorized admin read tests).
   - `adminPassword`: Password for that admin account (replaces `REPLACE_WITH_ADMIN_PASSWORD`).
3. Click **Save** (`Ctrl+S`).

> **Warning:** Never run mutating tests using real customer accounts.

## 5. How to Obtain Customer and Admin Tokens

You have two options to populate `customerToken` and `adminToken`:

### Option A: Zero-Write Token Paste (Recommended for Production Read-Only Runs)
1. Log in through the deployed frontend (`https://sole-stride-one.vercel.app`) with your test customer or admin account.
2. Copy the JWT token from your browser's storage/network response.
3. Paste the token into the **Current Value** of `customerToken` or `adminToken` in **SoleStride – Environment** and save.

### Option B: Via Postman Login Requests
1. Temporarily set `allowMutatingTests` **Current Value** to `true` (note: `POST /api/auth/login` writes a `USER_LOGIN` entry to `ActivityLog`).
2. Open **Group 2 - Mutating Tests (Manual Execution Only)** -> **B. Authentication (Mutating & Token Setup)**.
3. Run **[MANUAL] Login Customer (Saves customerToken)** and **[MANUAL] Login Admin (Saves adminToken)** individually.
   - Their test scripts automatically save `customerToken`, `adminToken`, and `testUserId`.
4. Set `allowMutatingTests` back to `false` immediately afterward.

## 6. How to Run Production-Safe Tests

1. Verify **SoleStride – Environment** is selected, `baseUrl` is `https://solestride-zylm.onrender.com`, and `allowMutatingTests` is `false`.
2. Ensure `customerToken` and `adminToken` are populated (otherwise authenticated tests in folders B, D, E, and F will return `401`).
3. Hover over **Group 1 - Production-Safe Tests (Read-Only)** -> click **...** -> **Run folder**.
   - **Important:** Run **only** Group 1, not the root collection, or verify `allowMutatingTests` is `false` so Group 2 is blocked by the safety guard.
4. Click **Run SoleStride – Complete API Testing Collection**.
5. Postman will automatically execute all 28 read-only/negative requests in order:
   - `Get All Products` saves `testProductId`, `testProductSize`, and `testProductColor`.
   - `Get Current Authenticated User` saves `testUserId`.
   - `Get Customer Orders` / `Get All Orders (Admin)` save `testOrderId` (if orders exist).

## 7. How to Run Manual Tests Against a Local or Staging Environment

Always prefer a **local** (`http://localhost:5001`) or **staging** backend and database when executing Group 2 mutating tests.

1. Start your local/staging backend (e.g., `http://localhost:5001`) connected to a non-production database.
2. In **SoleStride – Environment**, update **Current Value**:
   - `baseUrl` -> `http://localhost:5001`
   - `allowMutatingTests` -> `true`
3. First run **Group 1** -> **C. Products (Read-Only)** -> **Get All Products** to populate `testProductId`, `testProductSize`, and `testProductColor`.
4. Run Group 2 requests **one at a time manually** in order within each folder:

### What Each Mutating Section Modifies & How to Clean Up

| Folder | Database / Disk Changes | Safe Cleanup |
| :--- | :--- | :--- |
| **B. Authentication** | `Register` creates a `User` (`role: "user"`) and `ActivityLog` (`USER_REGISTERED`). `Login` creates `ActivityLog` (`USER_LOGIN`). | Use a dedicated test email (`test.shopper@example.com`). Delete the test user from MongoDB Compass/Atlas in your staging/local DB if desired. |
| **D. Cart** | `Add` and `Update` modify the test user's `Cart` document and log `CART_UPDATED` in `ActivityLog`. | Run **[MANUAL] Remove Product from Cart** (`DELETE /api/cart/{{testCartItemId}}`). Note: No "clear cart" endpoint exists. |
| **E. Orders** | `Place Order` creates an `Order`, **decrements `Product.stock`**, empties `Cart.items`, and logs `ORDER_PLACED`. | Only run against local/staging with a test cart item; restore test product stock via `PUT /api/products/:id` if needed. |
| **F. Admin Mutations** | `Create Product` inserts a `Product`, writes an image to `server/uploads/`, and saves `createdProductId`. `Update Product` modifies `createdProductId`. `Update Order Status` modifies `Order.status`. | Always run **[MANUAL] Delete Product (Admin Cleanup)** (`DELETE /api/products/{{createdProductId}}`) right after creating/updating test products. |
| **G. File Uploads** | Negative tests (`Missing Image`, `Invalid File Type`, `Exceeds 5MB`) fail with `400` before DB/product creation. `Successful Upload` creates a `Product` + file in `server/uploads/` and saves `createdProductId`. | Run **[MANUAL] Delete Product (Admin Cleanup)** after **[MANUAL] Upload Product Image - Successful Upload**. Note: Render's ephemeral disk resets on redeploy, while `Product` records persist in MongoDB until deleted. |

When finished, reset `allowMutatingTests` to `false` and `baseUrl` back to `https://solestride-zylm.onrender.com`.

## 8. How to Understand Test Results

- Every request validates status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), JSON envelope (`success`, `data`, `message`), schema keys, and error messages directly matching the Express controllers.
- **Green (`PASS`)**: All assertions for that request succeeded.
- **Red (`FAIL`)**: Expand the failed assertion in **Test Results** to see expected vs. actual HTTP status or JSON property.
- **Pre-request Error (`SAFETY GUARD`)**: Expected behavior when Group 2 is triggered while `allowMutatingTests` is `false`.

## 9. Troubleshooting Failed Requests

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **Error: `SAFETY GUARD: Mutating tests are disabled by default`** | You ran a Group 2 request with `allowMutatingTests` = `false`. | Only run Group 1 against production. For local/staging manual runs, set `allowMutatingTests` = `true`. |
| **`401 Authentication required`** | `customerToken` or `adminToken` is empty, or **SoleStride – Environment** is not selected. | Select **SoleStride – Environment** in the top-right dropdown and populate `customerToken` / `adminToken`. |
| **`401 Invalid or expired token`** | JWT expired (tokens expire in `7d` per `generateToken.js`) or was copied with extra quotes/spaces. | Re-obtain fresh tokens and paste without quotes or `Bearer ` prefix (headers already add `Bearer `). |
| **`403 Admin access required`** | `adminToken` actually belongs to a regular `user` account. | Use an account whose MongoDB `User.role` is `"admin"`. |
| **`404 Product not found` on `Get Single Product by ID`** | `testProductId` is empty because `Get All Products` wasn't run first. | Run **Get All Products** first to populate `testProductId`. |
| **`500 An unexpected server error occurred` on malformed `:id`** | `errorMiddleware.js` does not catch Mongoose `CastError` for malformed ObjectIds (e.g., `invalid-product-id`). | Expected current backend behavior; valid 24-hex non-existent IDs return `404`. |
| **Render request times out or takes >3s on first call** | Render free-tier cold start after inactivity. | Wait 30–60 seconds and re-run **Check API Health** (`GET /api/health`) to wake the service before running Group 1. |
| **File upload fails with `A local product image is required`** | No file is attached to the `image` key in `form-data`. | Postman exports do not bundle local binary files; manually select a `.jpg`, `.png`, `.webp`, or `.svg` file in the **Body -> form-data** `image` row before sending. |
