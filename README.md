# AMAANI — Field collection
Next.js / MongoDB / Leaflet. Starter implementation, not yet deployment-tested.

## Setup
Use Node.js 22+, run npm install, copy .env.example to .env.local. Set MONGODB_URI and DB name; set AUTH_SECRET (openssl rand -hex 32), ADMIN_PASSWORD (strong unique password, at least 16 characters), STAFF_ACCOUNTS_JSON (unique passwords of at least 16 characters). Never commit secrets. Configure MongoDB network access and a least-privilege database user. Run npm run dev; then npm run typecheck and npm run build. Admin username is admin. Staff usernames are keys in STAFF_ACCOUNTS_JSON. Rotate secrets to revoke all sessions. Deploy on an HTTPS commercial-compatible host. Use a permitted map tile service for production and set attribution; the default OSM tiles are for low-volume evaluation, subject to policy.

## Workflow
Admin creates locations by clicking map or using coordinates, selects ordered stops and assigns them to a staff username. Staff sees assigned routes and can capture GPS at the location and submit two provisional forms. Pins change to green after both forms, orange if revisit is requested, red if outstanding. Navigate opens Google Maps URLs without an API key. Connecting lines are visit order, not actual road routing. Admin can export CSV. Data and route records persist in MongoDB.

## Before go-live
Confirm actual form fields, retention/consent, tile provider terms, individual user management, rate limiting at hosting edge, backups, integration tests, and load limits. Do not deploy until secrets are set. No photo uploads or automatic routing in this MVP. Default map center is Kerala. Logo is a provisional vector recreation.
