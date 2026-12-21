# Contributing to NetOps Lab

Thanks for helping improve NetOps Lab.

## Setup

```bash
npm install
npx playwright install chromium
npm run dev
```

## Making a change

1. Create a branch from `main`.
2. Edit `src/index.html` (the whole app lives there) or the tooling around it.
3. Run `npm run check` (lint, static tests, build and Playwright).
4. If the UI changed, run `npm run build && npm run screenshots` and commit the new images.
5. Open a pull request and fill in the template.

## Guidelines

- Keep the app a single self-contained page: no external scripts and no backend.
- Keep all data synthetic. Use RFC 5737 (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`) for public
  addresses and RFC 1918 for private ones. Never add real customer names, circuits or IPs.
- Simulated commands should match real RouterOS / Huawei VRP / Windows output closely enough to build muscle memory.
