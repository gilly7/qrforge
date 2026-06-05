# QRForge

Forge QR codes at any scale — single codes, bulk batches, branded designs, and (coming soon) dynamic codes with analytics.

## Features

- **Single mode** — structured QR types (URL, WiFi, vCard, and more), live preview, PNG/SVG/PDF export
- **Bulk mode** — paste lines, CSV/JSON upload, or sequential generation; searchable preview grid; ZIP download
- **Design** — colors, logos, templates, and visual styling
- **Client-side first** — instant generation in the browser; server-side jobs for massive batches (coming soon)

## Quick start

```bash
cd qrforge
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

Static files are in `dist/` — deploy to any static host (GitHub Pages, Netlify, etc.).

## Roadmap

See [ROADMAP.md](ROADMAP.md) for the full phased product plan (design tools, dynamic QR, analytics, API, and more).

## Limits

- Client-side batches up to **5,000** codes (higher limits via server jobs in a future release)
- Very long strings may fail QR capacity; use higher error correction or shorter text
