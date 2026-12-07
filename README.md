# DocAnchor

Web app for DocAnchor. It connects to your GitHub repositories, has the [DocAnchor Engine](https://github.com/Tammibriggs/docanchor-engine) find the code mentioned in your docs, and shows the code each mention links to. Detecting when the docs drift from the code is still in progress.

## What it does

- **Connect repositories.** After signing in with GitHub or Google, you install the DocAnchor GitHub App. Then you choose the code repository, its branch, and where the docs are: a folder in the same repository or a separate docs repository.
- **Scan.** The app asks the engine to scan the repositories. The engine finds the code mentioned in the docs, links each mention to the code element it refers to, and saves the results to MongoDB.
- **Browse the links.** The dashboard lists the scanned doc pages. Open a page and click a highlighted term to see the code it links to.
- **Pull request reminder.** When someone opens a pull request against the chosen branch, DocAnchor comments on it asking them to check the docs. It doesn't yet check which docs the change affects.

## Getting started

Requires Node.js 20.9 or later, a MongoDB database, a GitHub App (see below) and a running [DocAnchor Engine](https://github.com/Tammibriggs/docanchor-engine).

```bash
git clone https://github.com/Tammibriggs/docanchor.git
cd docanchor
npm install
cp .env.example .env.local
```

Fill in `.env.local` as described below, then start the app:

```bash
npm run dev
```

The app runs at http://localhost:3000.

### Environment variables

| Variable | What it's for |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string, including the database name. Use the engine's database (its `MONGODB_DB_NAME`), because the dashboard reads the scan results the engine saves there. |
| `NEXTAUTH_SECRET` | A long random string for signing sessions, for example from `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | The app's address: `http://localhost:3000` when running locally. |
| `NEXT_PUBLIC_ENGINE_URL` | The engine's address: `http://localhost:3001` when running locally. |
| `ENCRYPTION_KEY` | Encrypts users' GitHub access tokens before they're stored. If it's empty, `NEXTAUTH_SECRET` is used instead. |
| `GITHUB_ID`, `GITHUB_SECRET` | OAuth client ID and secret for signing in with GitHub. The callback URL is `<app address>/api/auth/callback/github`. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth client ID and secret for signing in with Google. The callback URL is `<app address>/api/auth/callback/google`. |
| `NEXT_PUBLIC_GITHUB_APP_SLUG` | The GitHub App's name as it appears in its URL (`github.com/apps/<slug>`), used for the install link. |
| `GITHUB_APP_ID`, `GITHUB_PRIVATE_KEY` | The GitHub App's ID and private key. The engine needs the same two values. |
| `GITHUB_WEBHOOK_SECRET` | The GitHub App's webhook secret, used to check that webhook calls come from GitHub. |
| `QSTASH_TOKEN`, `QSTASH_URL` | Optional. When set, scans are queued through [Upstash QStash](https://upstash.com/docs/qstash), which then calls the engine, so the engine needs a public address. Both values are in the Upstash console. Without them, the app calls the engine directly. |
| `QSTASH_RECEIVER_BASE_URL` | Optional. The engine address to send scans to, if it differs from `NEXT_PUBLIC_ENGINE_URL`. |

### GitHub App

Create a GitHub App under **Settings → Developer settings → GitHub Apps** with these settings:

- **Webhook URL:** `<app address>/api/webhooks/github`, with a webhook secret. GitHub must be able to reach this address, so an app running locally needs a tunnel.
- **Setup URL:** `<app address>/api/github/callback`. GitHub sends people here after they install the app, to finish onboarding.
- **Repository permissions:** Contents (read-only), Pull requests (read and write) and Metadata (read-only).
- **Events:** Pull request.

## Project structure

- `src/app`: pages (landing page, sign-in, onboarding and dashboard), with API routes under `src/app/api`
- `src/components`: UI components
- `src/models`: Mongoose models. The engine reads and writes some of the same collections.
- `src/lib`: sign-in, database connection and token encryption
