# Namma Cup

A responsive coffee-ordering storefront based on **ajaykumarn07/namma-cup**. The original twelve-item menu, rupee pricing, cash checkout, account features, order tracking, and café administration are preserved.

## The palette

| Visual role | Color | Use |
| --- | --- | --- |
| 60% foundation | `#EEE5D4` cream | Page backgrounds, cards, forms, and dialogs |
| 30% structure | `#1D4A35` forest green | Hero, headings, navigation, and selected controls |
| 10% accent | `#F2462E` tomato red | Order buttons, highlights, and brand details |

The storefront uses React JSX and JavaScript, with shared theme tokens in `src/index.css`. It includes locally hosted DM Sans and DM Serif Display, original coffee photography assets, responsive layouts, keyboard-friendly dialogs, and reduced-motion support.

## Server connection

Option B's UI always calls the original Express API at `/api`. Menu items, authentication, checkout, order history and administration use the server's SQLite database; only the cart is stored locally. In development, Vite proxies `/api` to port 3000.

**On your existing server:** serve this build's `dist` as the original `client/dist`, or point `CLIENT_DIST` at its absolute path. Keep the existing `.env` and SQLite volume; no accounts or orders need to be copied.

**Existing live server:** set `NAMMA_SERVER_ORIGIN` in Vercel to your server's HTTPS origin (without `/api`) and redeploy. The proxy forwards the original HttpOnly session cookie and never switches databases if the upstream is unavailable. A GitHub repository URL is not an API host. Without a configured host, the deployed preview runs the same API with temporary, per-instance SQLite storage; preview orders do not reach your café.

## Connected café

```sh
npm ci
test -f .env || cp .env.example .env
# Edit .env: replace the ADMIN_PASSWORD placeholder and set ADMIN_EMAIL.
# For production, also configure JWT_SECRET and persistent database storage.
npm run seed
npm run build:cafe
npm run serve:cafe
```

The server reads `ADMIN_PASSWORD` from the root `.env` when creating the first admin account. It rejects the placeholder and never logs the password. Existing admins can change their password under **My account**. Keep `.env` private; only the placeholder template `.env.example` belongs in Git.

This serves the updated UI and the original Express/SQLite API on the same origin. Alternatively, use the included Dockerfile and Docker Compose configuration for a persistent, HTTPS-enabled deployment. See **STOREFRONT.md** for setup and migration details.

## Database

`npm run seed` runs `server/src/seed.js` to create the SQLite schema and seed the twelve menu items. The database is stored at `server/data/embercup.db` unless `DB_PATH` is set. Running the command again does not duplicate menu items or create an admin account. Keep the database private and on persistent storage.

## Development Workflow

This project uses feature branches and pull requests
to manage code changes before merging into main.
