# Billket

### Billing, inventory, and business management that keeps working offline.

Billket is a Flutter business application for invoicing, inventory, payments, GST workflows, and financial reporting. The client stores day-to-day business data locally in SQLite; an optional Fastify service provides accounts, cloud sync, and an administration portal.

> **Project status:** Active development. Features and platform integrations are evolving; verify regulatory and accounting outputs before using them for official filings.

---

## At a glance

| Area | Technology |
| --- | --- |
| Client | Flutter / Dart, Material 3, Provider |
| Local data | SQLite via `sqflite`; SQLite FFI for desktop and tests |
| API | Node.js, TypeScript, Fastify |
| Server data | Prisma ORM with SQLite |
| Authentication | JWT bearer tokens; bcrypt password hashing |
| Validation | Zod |
| Main client targets | Android, Windows desktop, and web |

## Contents

- [What you can do](#what-you-can-do)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Requirements](#requirements)
- [Get started](#get-started)
- [Configuration](#configuration)
- [Run and build](#run-and-build)
- [API overview](#api-overview)
- [Data and sync model](#data-and-sync-model)
- [Quality checks](#quality-checks)
- [Troubleshooting](#troubleshooting)
- [Security notes](#security-notes)

## What you can do

- **Sell:** create invoices, quotations, sales orders, and delivery challans; scan product barcodes; generate and share PDF invoices.
- **Buy and manage stock:** record purchases and purchase orders, track stock movements, and manage products, SKUs, HSN codes, and GST rates.
- **Manage parties and payments:** maintain customer and supplier records, record payment-in/payment-out, follow receivables and payables, and manage cash, bank accounts, and cheques.
- **Review the business:** view sales, inventory, and financial reports; maintain audit history; import and export business data.
- **Work with GST:** calculate intra-state CGST/SGST and inter-state IGST, and review GST summaries and report screens.
- **Work offline:** keep core client workflows on the local database and queue eligible changes for synchronization when the service is available.
- **Use the cloud service:** authenticate, synchronize supported business data, and manage the service through its admin web portal.

Availability and completeness vary by workflow. In particular, report screens are not a substitute for accounting review or government filing software.

**GST limitation:** Billket does not currently connect to GSTN or import GSTR-2B statements. The GSTR-2B screen will not fabricate reconciliation rows, and purchase tax is excluded from eligible ITC until verified data is available. Review GST calculations with a qualified accountant before filing.

## Architecture

```mermaid
flowchart LR
    UI[Flutter screens] --> State[Provider: Session and SyncEngine]
    State --> Domain[Billing, GST, inventory and business services]
    Domain --> Repo[Repository]
    Repo --> Local[(SQLite local database)]
    Repo --> Queue[(Local sync queue)]
    Queue --> Sync[SyncEngine / SyncService]
    Sync --> API[Fastify REST API]
    API --> Auth[JWT auth and Zod validation]
    API --> ServerDB[(Prisma / SQLite)]
    Admin[Admin portal] --> API
```

### Client

The application starts in `app/lib/main.dart`. Its main layers are:

1. **Feature screens** under `app/lib/features/` provide sales, inventory, payments, reports, GST, and business administration UI.
2. **Core services** under `app/lib/core/` contain billing calculations, money formatting, authentication, session state, and API clients.
3. **Repository and database** under `app/lib/data/` persist application data and expose operations to the feature layer.
4. **Sync engine** under `app/lib/sync/` coordinates queued pushes and remote pulls.

Flutter `Provider` exposes session and sync state to the UI. SQLite is the local data store; Android/iOS use the native SQLite path and desktop/tests use SQLite FFI. The current web database adapter opens an in-memory SQLite database, so web data should not be assumed to persist after a browser session.

### Server

The Fastify server is implemented in `backend/src/`. `backend/src/server.ts` wires API routes and serves the admin UI from `backend/public/admin/`. Prisma models and the server database configuration are in `backend/prisma/schema.prisma`.

## Repository layout

```text
.
├── app/
│   ├── lib/
│   │   ├── core/           # Domain services, models, API client, session
│   │   ├── data/           # SQLite schema, repository, seed data
│   │   ├── features/       # Flutter screens grouped by business domain
│   │   ├── sync/           # Offline/cloud synchronization engine
│   │   └── utils/          # PDF, export, and shared UI helpers
│   └── test/               # Flutter unit and widget tests
├── backend/
│   ├── prisma/             # Prisma schema and SQLite configuration
│   ├── public/admin/       # Static administration portal
│   ├── src/                # Fastify API and services
│   └── test/               # Node test-runner tests
├── BUILD_GUIDE.md          # Expanded platform build instructions
└── PROJECT_STATE.md        # Detailed feature inventory and roadmap
```

## Requirements

- Git
- Flutter SDK with Dart 3 (the package requires Dart `>=3.0.0 <4.0.0`)
- Node.js 18+ and npm 9+
- Android Studio / Android SDK for Android builds
- Visual Studio 2022 with **Desktop development with C++** for Windows builds
- A current Chrome or Edge installation for web development

Check your Flutter installation and target platform setup with:

```bash
flutter doctor -v
```

## Get started

### 1. Clone the repository

```bash
git clone https://github.com/soumya031/Bill-App.git
cd Bill-App
```

### 2. Install client packages

```bash
cd app
flutter pub get
```

### 3. Install and initialize the backend

In another terminal, from the repository root:

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
```

`db push` creates or updates the local SQLite database described by the Prisma schema. The schema currently points to `backend/prisma/dev.db`.

### 4. Start the API

```bash
npm run dev
```

By default, the API listens on port `4000`. Check `http://localhost:4000/health` for the health response. For a production build:

```bash
npm run build
npm start
```

## Configuration

The backend loads environment variables from `backend/.env` via `dotenv`. Common settings:

```dotenv
PORT=4000
NODE_ENV=development
JWT_SECRET=replace-with-a-long-random-secret
```

Set a unique, high-entropy `JWT_SECRET` of at least 32 characters in production; the server refuses to start with a missing, short, or development fallback secret. Never commit real secrets. The Prisma SQLite URL is currently defined in `backend/prisma/schema.prisma`, rather than read from `DATABASE_URL`.

The Flutter API client defaults to `http://10.0.2.2:4000`, the Android emulator address for reaching the host machine. An Android device, desktop app, or browser may need an address reachable from that target (for example, the development machine's LAN address). The client also supports setting a base URL in code through `ApiClient`.

## Run and build

Commands below assume you run them from the indicated directory.

### Run the Flutter app

```bash
cd app
flutter devices
flutter run
```

Choose a connected device explicitly with `flutter run -d <device-id>` when more than one device is available.

### Build Android

```bash
cd app
flutter build apk --release
```

For Google Play distribution:

```bash
flutter build appbundle --release
```

APK output: `app/build/app/outputs/flutter-apk/app-release.apk`

App Bundle output: `app/build/app/outputs/bundle/release/app-release.aab`

For production distribution, configure a private upload keystore. Keep signing credentials outside version control.

### Build Windows desktop

```bash
cd app
flutter config --enable-windows-desktop
flutter build windows --release
```

The distributable files are in `app/build/windows/x64/runner/Release/`. Keep the executable, Flutter runtime DLLs, and `data/` directory together.

### Build web

```bash
cd app
flutter config --enable-web
flutter build web --release
```

Serve the generated `app/build/web/` directory with a static web server configured for Flutter's client-side routing. Remember that the current web database uses in-memory SQLite.

## API overview

All API routes are implemented in `backend/src/server.ts`. Authenticated requests use a bearer token; business-scoped requests may include the `X-Business-Id` header.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `POST` | `/api/v1/auth/register` | Register a user |
| `POST` | `/api/v1/auth/login` | Authenticate a user |
| `GET` | `/api/v1/gst/lookup/:gstin` | GSTIN lookup |
| `GET`, `POST` | `/api/v1/businesses` | List and create businesses |
| `GET`, `POST` | `/api/v1/customers`, `/suppliers`, `/products` | Party and product data |
| `GET`, `POST` | `/api/v1/invoices`, `/quotations`, `/orders` | Sales documents |
| `GET`, `POST` | `/api/v1/purchase-orders`, `/challans`, `/returns` | Purchase and fulfilment documents |
| `GET`, `POST` | `/api/v1/payments`, `/expenses`, `/bank-accounts`, `/cheques` | Cash and bank workflows |
| `GET`, `POST` | `/api/v1/ledger` | Ledger access and writes |
| `POST`, `GET` | `/api/v1/sync/push`, `/api/v1/sync/pull` | Push and pull queued changes |
| `GET` | `/admin/` | Administration portal |

The admin API is under `/api/v1/admin/*` and requires an administrator or owner role.

## Data and sync model

### Local business data

`AppDatabase` creates the local SQLite schema. Its tables cover businesses, customers, suppliers, products, invoices and invoice lines, stock movements, payments, expenses, ledger entries, audit records, quotations, orders, challans, returns, bank accounts, cheques, and the sync queue.

The repository is the application-facing persistence boundary. Keep transaction-related writes together and use the repository/domain services rather than writing to SQLite directly from a screen.

### Financial and stock workflows

- Billing calculations are centralized in `BillingEngine`; GST treatment depends on business registration and place-of-supply/state information.
- Monetary calculations use integer-backed `Money` values in paise to avoid floating-point arithmetic errors.
- Sales, purchases, payments, returns, and bank operations update related business records together; preserve transaction and audit history when changing these workflows.
- Stock changes are recorded with stock movement history rather than treated as an isolated product field.

### Synchronization

The client records eligible changes in its local sync queue. `SyncEngine` uses `SyncService` to send queued records and request remote changes. The server persists sync queue records and uses idempotency keys when provided. Sync requires a reachable API and valid authentication; local workflows remain available when the network is unavailable.

## Quality checks

Run the Flutter checks from `app/`:

```bash
flutter analyze
flutter test
```

Run backend checks from `backend/`:

```bash
npm run build
npm test
```

The backend tests use the configured local service/database, so initialize Prisma (`npx prisma generate` and `npx prisma db push`) before running them.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Android emulator cannot reach the API | Confirm the server is running on port `4000`; use the emulator host address `10.0.2.2`, not `localhost`. |
| Physical device cannot reach the API | Use the development machine's LAN IP, ensure both devices share a network, and allow the port through the local firewall. |
| Prisma client initialization error | Run `npx prisma generate` in `backend/`. |
| Database schema or table missing | Run `npx prisma db push` in `backend/` and inspect the SQLite URL in the Prisma schema. |
| Android build fails | Run `flutter doctor -v`; verify the Android SDK and Java toolchain are installed. |
| Windows build fails | Install Visual Studio 2022's **Desktop development with C++** workload. |
| Browser data disappears after restart | This web build currently uses an in-memory SQLite database; do not rely on browser persistence. |

For more platform-specific setup instructions, see [BUILD_GUIDE.md](./BUILD_GUIDE.md). For the feature inventory and known roadmap items, see [PROJECT_STATE.md](./PROJECT_STATE.md).

## Security notes

- Use HTTPS for deployments and protect `JWT_SECRET`, database files, backups, and signing keys.
- Replace development secrets before exposing the API outside a trusted local environment.
- Restrict admin credentials and the admin API to authorized operators.
- Review the deployment configuration, backup retention, and access controls before using real customer or financial data.
- Treat generated reports as operational tools; verify tax and accounting outputs with a qualified professional before filing or relying on them.
