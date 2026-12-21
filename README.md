<div align="center">

<img src="src/favicon.svg" width="64" height="64" alt="NetOps Lab logo">

# NetOps Lab

**An interactive ISP corporate service assurance simulator, built for NOC and support engineers.**

Monitor a synthetic ISP network, break it on purpose, then diagnose and fix it with real-world
MikroTik RouterOS, Huawei VRP and Windows commands, all in one browser tab.

[![Live demo](https://img.shields.io/badge/demo-live-0a5cff?style=for-the-badge)](https://mubashshiramin.github.io/netops-lab/)
[![CI](https://github.com/mubashshiramin/netops-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/mubashshiramin/netops-lab/actions/workflows/ci.yml)
[![Deploy](https://github.com/mubashshiramin/netops-lab/actions/workflows/deploy.yml/badge.svg)](https://github.com/mubashshiramin/netops-lab/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

### [▶ Open the live demo](https://mubashshiramin.github.io/netops-lab/)

<img src="docs/screenshots/dashboard.png" alt="NOC dashboard showing the core router, BDIX and IIG upstreams, four POPs and their corporate clients" width="900">

</div>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [Testing & CI/CD](#testing--cicd)
- [Contributing](#contributing)
- [License](#license)

## Features

| Area                  | What you can do                                                                                                                                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **NOC dashboard**     | Metro-map topology of the core router, the local (BDIX) and international (IIG) upstreams and four POPs. Every client hangs off its POP on its own fiber, coloured up, degraded or down. Live alarms, an event log and a trainer panel to inject faults (fiber cut, high attenuation, CPE power failure and more). |
| **Corporate clients** | Each client has its WAN /30, private LAN, CIR, VLAN and POP port. Live bandwidth, latency, packet loss and optical Rx power, plus 11 checks: call the client, POP port status, DDM, ping from the gateway, traceroute, nslookup, CPE logs and others.                                                              |
| **MRTG & bandwidth**  | Daily, weekly, monthly and yearly graphs, the 95th percentile and a btest-style bandwidth test. Flip between the POP-port view and the client-router view to see why In and Out swap. Traffic follows a Bangladesh work week, so Fridays are low.                                                                  |
| **Incident drills**   | A client complaint arrives as a ticket. Investigate, pick the root cause and the action, and get scored against a 4-hour SLA. Physical faults are repaired by a simulated field team; config faults you fix yourself.                                                                                              |
| **Terminal**          | Simulated MikroTik RouterOS, Huawei VRP (POP and client switches) and Windows: `/ip route print`, `/export`, `dis int br`, `display transceiver … verbose`, `stp enable`, `ipconfig /all`, `tracert` and more. Changes really change the network: restoring a deleted default route brings the client back.        |
| **Winbox**            | A Winbox-style window (Interfaces, Addresses, Routes, NAT, DNS, Ping, Torch) that shares the same router state as the Terminal.                                                                                                                                                                                    |
| **IPv4 & subnetting** | Subnet calculator with bit view, public/private/special address ranges, a /30 and /29 handover explainer, a VLSM planner and an endless subnetting quiz.                                                                                                                                                           |
| **Learn networking**  | The OSI model as a support engineer sees it, a hop-by-hop packet journey (MAC, VLAN tag, NAT, TTL), four troubleshooting procedures, an optical power budget calculator and a glossary.                                                                                                                            |

> All clients, IP addresses and traffic are synthetic. Public addresses use the RFC 5737 documentation ranges.
> Progress (score, drills) is stored only in your browser's `localStorage`.

## Screenshots

| NOC dashboard (dark)                                           | Corporate clients                               |
| -------------------------------------------------------------- | ----------------------------------------------- |
| ![Dashboard in dark mode](docs/screenshots/dashboard-dark.png) | ![Clients](docs/screenshots/clients.png)        |
| **MRTG & bandwidth**                                           | **Incident drills**                             |
| ![MRTG graphs](docs/screenshots/mrtg.png)                      | ![Incident drills](docs/screenshots/drills.png) |
| **Terminal (RouterOS)**                                        | **Winbox**                                      |
| ![Terminal](docs/screenshots/terminal.png)                     | ![Winbox](docs/screenshots/winbox.png)          |
| **IPv4 & subnetting**                                          | **Learn networking**                            |
| ![Subnetting](docs/screenshots/ipv4.png)                       | ![Learn](docs/screenshots/learn.png)            |

## Quick start

NetOps Lab is a single, dependency-free HTML page. No framework and no backend.

**Just open it:** download [`src/index.html`](src/index.html) and open it in any modern browser.

**Or run it locally with Node.js 20+:**

```bash
git clone https://github.com/mubashshiramin/netops-lab.git
cd netops-lab
npm install
npm run dev        # serves src/ at http://localhost:4173
```

| Script                | Purpose                                                                  |
| --------------------- | ------------------------------------------------------------------------ |
| `npm run dev`         | Serve `src/` locally                                                     |
| `npm run build`       | Build the deployable site into `dist/`                                   |
| `npm run preview`     | Serve the built `dist/`                                                  |
| `npm run lint`        | Validate the HTML and check formatting                                   |
| `npm test`            | Fast static tests (structure, inline scripts parse, no external scripts) |
| `npm run test:e2e`    | Playwright end-to-end tests on desktop and mobile Chrome                 |
| `npm run check`       | Everything CI runs, in order                                             |
| `npm run screenshots` | Regenerate the README screenshots                                        |

First-time Playwright users: run `npx playwright install chromium` once.

## Project structure

```
netops-lab/
├── src/
│   ├── index.html          # The whole app: markup, styles and simulator logic
│   └── favicon.svg
├── scripts/
│   ├── build.mjs           # src/ → dist/ (+ 404.html, .nojekyll, build-info.json)
│   ├── serve.mjs           # Zero-dependency static server for dev and tests
│   └── screenshots.mjs     # Regenerates docs/screenshots/
├── tests/                  # node:test static checks
├── e2e/                    # Playwright end-to-end tests
├── docs/screenshots/
└── .github/
    ├── workflows/ci.yml        # Lint, unit tests, build, Playwright
    ├── workflows/deploy.yml    # Build → GitHub Pages → smoke-test the live URL
    └── dependabot.yml
```

## Testing & CI/CD

- **CI** (`ci.yml`) runs on every push and pull request: HTML validation, Prettier, static tests, a build,
  and Playwright tests that open every section on desktop and mobile, run a RouterOS command in the terminal
  and check the subnet calculator. Any uncaught JavaScript error fails the run.
- **Deploy** (`deploy.yml`) runs on every push to `main`: it builds `dist/`, publishes it to GitHub Pages,
  waits until the live site serves the new commit (via `build-info.json`), then runs the Playwright suite
  against the live URL.
- **Dependabot** keeps GitHub Actions and dev dependencies up to date.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Mubashshir Amin
