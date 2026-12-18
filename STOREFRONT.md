# Namma Cup — updated storefront

The original Namma Cup menu, pricing, sizes, API, SQLite schema, authentication, permissions and order lifecycle are retained. The React/JSX storefront uses a 60/30/10 visual hierarchy: cream `#EEE5D4` surfaces, forest `#1D4A35` structure and typography, and tomato `#F2462E` calls to action. All interface colors derive from the design tokens in `src/index.css`. Photography and fonts are served locally.

## Hosted server connection

The same UI build uses `/api` everywhere. Set the server-only `NAMMA_SERVER_ORIGIN` environment variable on Vercel to the HTTPS origin of your running Namma Cup API and redeploy. The gateway forwards methods, JSON, query parameters, response statuses and the café's HttpOnly session cookie. Your existing server remains the sole source of truth. No CORS changes, database migration, admin password in the browser, or browser-local account fallback is needed.

Without a live origin the hosted preview runs the repository's Express application with a temporary in-memory SQLite database. Its accounts and orders can reset between instances and are never sent to a real café. Connecting an origin uses only that server's data, not preview data.

## Run with the original server

1. Configure `.env` from `.env.example`; use a strong JWT_SECRET and the shop’s admin credentials. Configure the SQLite path on persistent storage.
2. Install workspace dependencies with `npm ci`, then run `npm run seed`. The existing `server/src/seed.js` initializes the schema and menu at `DB_PATH` (default: `server/data/embercup.db`) without creating a placeholder admin account.
3. Build the real-API frontend with `npm run build`.
4. Start `node server/start-storefront.js` behind an HTTPS reverse proxy. This serves both the frontend and `/api` from the same origin. Use `COOKIE_SECURE=false` only for local HTTP testing.
5. Sign in using the original server’s admin account to manage availability, menu items and order statuses. Server-backed orders refresh every eight seconds. The server computes all prices and validates authorization regardless of client state.

The free-delivery message uses `/api/config`, keeping it consistent with the actual ₹500 threshold in the original API rather than the old hard-coded ₹200 banner. Pickup is always free. Payment is cash only.

## Docker and verification

The included Dockerfile builds the server-backed storefront, not the preview. The original Compose configuration keeps the `embercup-data` volume and HTTPS proxy. Set `DOMAIN`, `JWT_SECRET` and admin credentials in `.env`, then use `docker compose up -d --build`. The database adapter prefers the original native driver and supports Node 24’s bundled SQLite when a native addon is unavailable. Both use the same database and transactional order logic.

- `npm run lint` checks the UI code.

Original source: ajaykumarn07/namma-cup, revision 33360dbebe31632ac70cd0db8423bb3b48bd7050.
