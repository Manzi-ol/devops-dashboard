# DevOps Dashboard

> Project #99 - [Manzi's 100 GitHub Projects Roadmap](https://github.com/Manzi-ol)

A DevOps control room: service health derived from recent checks, uptime percentages, incident severity and an incident queue, plus a deploy pipeline view.

## Features

['Service cards with health derived from recent checks', 'Uptime percentage per service', 'Incident queue with severity and resolution', 'Deploy pipeline with stages', 'Search and status filters', 'State persisted in localStorage']

## Stack

Next.js 14 (App Router), React 18, plain CSS. All data is local or seeded; no API key is required to run or test.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Test and build

```bash
npm test
npm run build
```

`npm test` runs the pure logic with `node --test`; no browser or server is needed.

## Layout

| File | Purpose |
|------|---------|
| `app/page.js` | Interactive page |
| `lib/logic.mjs` | Pure, tested business logic |
| `tests/logic.test.mjs` | Tests |

## How it works

`healthOf()` looks at the most recent checks, `uptime()` averages them, and `worstFirst()` sorts the board so degraded services come first. Incidents are independent rows with an open/resolved status, so resolving one never changes history.

---

Built by [Manzi](https://github.com/Manzi-ol) - Phase 5: Flagship & Portfolio-Level.
