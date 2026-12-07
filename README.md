# AMAANI — Field collection
Next.js / MongoDB / Leaflet. Starter implementation, not yet deployment-tested.

## Setup
Use Node.js 22+, run npm install, create a local .env.local file (do not commit it). Set MONGODB_URI and DB name; set ADMIN_EMAIL to the intended admin email, AUTH_SECRET (openssl rand -hex 32), ADMIN_PASSWORD (at least 8 characters; a strong unique password of 16 or more characters is recommended for production), STAFF_ACCOUNTS_JSON (unique passwords of at least 16 characters). Never commit secrets. Configure MongoDB network access and a least-privilege database user. Run npm run dev; then npm run typecheck and npm run build. Admin signs in using ADMIN_EMAIL and the separate ADMIN_PASSWORD, not their email provider password. Staff account keys in STAFF_ACCOUNTS_JSON may be simple usernames (e.g. collector1) or email addresses; staff passwords still require at least 16 characters. Remember me is optional and lasts up to 7 days. Rotate secrets to revoke all sessions. Deploy on an HTTPS commercial-compatible host. Use a permitted map tile service for production and set attribution; the default OSM tiles are for low-volume evaluation, subject to policy.

## Workflow
Admin creates locations by clicking map or using coordinates, selects ordered stops and assigns them to a staff username. Staff sees assigned routes and can save one unified business form. Pins change to green after submission, orange if revisit is requested, red if outstanding. Sales status (new/visited/customer) is independent of collection status. Navigate opens Google Maps URLs without an API key. Connecting lines are visit order, not actual road routing. Admin can export CSV. Data and route records persist in MongoDB.

## Before go-live
Confirm data retention/consent, tile provider terms, individual user management, rate limiting at hosting edge, backups, integration tests, and load limits. Do not deploy until secrets are set. No photo uploads or automatic routing in this MVP. Default map center is Malappuram district, zoom 11. Logo is a provisional vector recreation.

## Public and internal routes
- `/` — AMAANI Foods Coming Soon.
- `/admin` — authenticated dashboard, maps, routes and exports.
- `/data-collection` (alias `/collection`) — public submission-only forms with GPS and consent. Each submission creates a collected business location; it does not modify existing locations. No public record read API. Configure trusted proxy IP headers and edge rate limits/CAPTCHA before exposing to substantial public traffic.

Server environment variables: MONGODB_URI, MONGODB_DB, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, STAFF_ACCOUNTS_JSON (optional). Never use an actual mailbox password as the app password.

## Business data v2
A single business form captures name, owner/manager, mobile, full address and GPS, category, monthly oil requirement and unit, current brand, purchase method, delivery frequency, estimated monthly sales potential and unit, and sales status. Unknown quantities remain null. Existing form1/form2 fields remain stored; legacy owner and phone are prefilled in the new edit form. New fields are added on save, without bulk deletion or speculative migration. CSV includes business data and legacy notes. Malappuram is the intended collection district; map centering and district label are not a verified boundary/geofence. GPS distance is straight-line, not road distance; Google Maps directions show actual routing. Public submissions are not automatically deduplicated or verified. Review legacy records and duplicates before rollout.
