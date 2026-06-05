# QRForge Roadmap

Phased plan from client-side generator to full QR platform.

## Phase 0 — Rename and rebrand ✓

- QRForge branding, package rename, favicon

## Phase 1 — Core generation MVP

- **QR types**: URL, Plain Text, Email, Phone, SMS, WiFi, vCard, Geo, Event
- **Bulk input**: CSV/JSON upload, sequential generator, column mapping
- **Preview grid**: search, filter, zoom, virtualized scrolling
- **Export**: PNG, SVG, PDF, ZIP
- Modular `src/` layout (generation, qr-types, ui, export)

## Phase 2 — Design and customization

- Visual designer with `qr-code-styling` (gradients, rounded modules, custom eyes)
- Logo embed with auto error-correction adjustment
- Frame/border templates with CTA text
- Templates gallery (events, retail, inventory)
- High-contrast accessibility presets
- AI design suggestions (via backend proxy, optional)

## Phase 3 — Backend foundation and scale

- **Stack**: Vite + React frontend, Node/Fastify API, PostgreSQL, Redis job queue, S3 storage
- Server-side bulk generation (100,000+ codes)
- Label/print suite (Avery, A4, custom sizes, variable data merge)
- High-res export (3000px+ PNG, EPS)

## Phase 4 — Dynamic QR and management

- Short URL redirect service (`/r/{shortId}`)
- Editable destinations with version history and rollback
- Folders, projects, tags, bulk actions
- My Library dashboard — re-download and re-generate

## Phase 5 — Analytics and integrations

- Scan stats: total/unique, time series, geo, device/OS/browser
- Geo-fencing, A/B testing, conversion funnels
- Exportable reports, scheduled email summaries
- GA4, Facebook Pixel, Zapier, webhooks

## Phase 6 — Productivity, API, and verticals

- REST API + JS/Python SDKs
- AI assistant for bulk job configuration
- Campaigns and reusable branded template sets
- Custom short domains
- QR Scanner PWA with scan history
- Event check-in system
- Asset/inventory mode with serial tracking
