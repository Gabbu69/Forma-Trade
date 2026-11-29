# Forma Trade

Forma Trade is a wholesale marketplace for desk accessories, peripherals, and lighting. Retailers buy from multiple suppliers in one purchase order. Each supplier manages its own inventory, shipment, and sales.

[Run locally](#run-locally) · [Try a two-supplier purchase](#try-a-two-supplier-purchase) · [Tests](#tests-and-audit-log)

[![Forma Trade automated checks on main](https://github.com/Gabbu69/Forma-Trade/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/Gabbu69/Forma-Trade/actions/workflows/checks.yml)

![Forma Trade catalog showing pack prices, per-unit pricing, supplier stock, and the featured product banner](docs/marketplace.jpg)

## Run locally

On Windows, the default launcher requires PHP 8.1+ on PATH with PDO MySQL, mbstring, and GD with WebP support. Install MariaDB with its server and database initializer.

1. Double-click **start.cmd**, or run it from the project folder.

   ```powershell
   .\start.cmd
   ```

2. Open [http://127.0.0.1:8077/](http://127.0.0.1:8077/). The first launch creates `.env`, initializes the private database on loopback port 33317, and seeds the catalog. Later launches preserve your data.

The storefront, photos, and charts work offline. Press **Ctrl+C** in the launch window to stop the web server.

<details>
<summary>Custom port or existing database</summary>

To change the port and leave the browser closed, run:

```powershell
.\start.cmd -NoBrowser -Port 8080
```

Set `FORMA_MARIADB_BIN` if MariaDB is installed outside the folders the launcher searches. The default search checks Program Files and `C:\xampp`.

To use an existing MySQL 8 or MariaDB server, copy `.env.example` to `.env` and configure a dedicated UTF-8 database and app user. Grant SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, and REFERENCES on that database. Run:

```powershell
php -d extension=pdo_mysql backend/setup.php
.\start.cmd
```

The same setup command applies additive upgrades to an existing database. Sessions created before session versioning require a fresh sign-in after the upgrade.

</details>

## Demo accounts

On the sign-in page, open **Use a demo account** and select an account. The shared local demo password is `FormaDemo24!`.

| Account | Role | Email |
| --- | --- | --- |
| North Retail | Buyer | `north@forma.test` |
| Bay Retail | Buyer | `bay@forma.test` |
| Form Studio | Vendor | `form@forma.test` |
| Field Objects | Vendor | `field@forma.test` |

Both roles can edit their profile, choose a theme, and manage notifications. In **Settings**, a signed-in user can generate a one-time recovery code.

## Try a two-supplier purchase

The demo catalog has 18 products from two suppliers. Sign in as **North Retail** to follow one purchase from checkout to shipment and sales reporting.

1. Add one pack of **Studio Mechanical Keyboard** from Form Studio and one pack of **Arc Task Lamp** from Field Objects. The cart total is **₱13,500** for six units across two packs.
2. Place the order and save the PO number. **Purchase orders** shows one order with two supplier shipments.
3. Sign in as **Form Studio** and **Field Objects**. In each account, find the PO under **Orders** and mark its shipment complete. In **Overview**, compare the sales chart with the downloaded CSV.
4. Return as **North Retail** to review the shipment notifications, print the order, or rate a completed item. Open **Buy Again** on demo order **PO-1001** to review current pack sizes and prices before reordering.

## What you can do

| Workspace | Features |
| --- | --- |
| Marketplace | Search by product or supplier, compare pack and unit prices, and filter by category, price, stock, or rating. On phones, the same filters are available in a drawer. |
| Buyer | Review quantities by supplier, adjust items to available stock, track shipments, print purchase orders, rate completed items, and reorder. |
| Vendor | Manage listings and low-stock alerts, find orders by PO number, buyer, or status, update fulfillment, and export completed sales as CSV. |
| Appearance | Save a light or dark theme in the browser. Reduced motion skips page and theme animations and starts the featured product banner on a still image. |

## How it works

PHP 8 and PDO handle requests and database access. Bootstrap 5 and vanilla JavaScript power the storefront and vendor workspace, and Chart.js renders sales reports. Checkout locks inventory and records purchase lines in one InnoDB transaction. Each line keeps the price and pack size accepted at checkout, so the purchase history reflects the original order.

[Data model](docs/data-model.md) · [API reference](docs/api.md) · [SQL schema](backend/config/schema.sql) · [Demo seed](database_seed.sql)

## Tests and audit log

Start the local database first. **Python 3.10+** runs the API acceptance suite against an isolated test database.

```powershell
python tests/acceptance.py
```

For the browser walkthrough, install Node.js and Microsoft Edge, then install Playwright in the ignored runtime folder.

```powershell
npm install --prefix .runtime/browser playwright
$env:NODE_PATH = (Resolve-Path .runtime/browser/node_modules).Path
python tests/acceptance.py --browser
```

Use `$env:FORMA_BROWSER = "chrome"` for installed Chrome. The suite checks 375, 768, and 1440 px viewports and saves screenshots in `.runtime/qa`. GitHub Actions runs syntax checks and the API suite on both MySQL 8.0 and MariaDB 10.11 for pull requests and pushes to `main`.

To review the latest 50 local security events, run:

```powershell
php -d extension=pdo_mysql backend/audit.php
```

The audit records include the action, outcome, timestamp, and account when known. Passwords and recovery codes are excluded. Authentication rate limits return HTTP 429 with a retry time.

## ICT 07 project

**Web Design and Development · Senior Project · Option B**

| Student | GitHub |
| --- | --- |
| Edgardo Gabriel L. Paclibar | [Gabbu_69 (@Gabbu69)](https://github.com/Gabbu69) |
| Ruby Jean B. Solomon | [Andyyy28 (@Andyyy28)](https://github.com/Andyyy28) |

The project covers a multi-vendor B2B marketplace and inventory system. Downloadable sales reports and rate limiting with audit logging are the two extra-credit features.

[Project requirements](docs/requirements.md) · [Defense checklist](docs/defense-checklist.md)
