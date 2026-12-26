# [hyppykeli.fi](https://hyppykeli.fi)

Skydiving weather app. Weather data is fetched directly from the browser (FMI,
Open-Meteo, Digitraffic, and Flyk) with no backend.

## Development

Node and pnpm are managed with [mise](https://mise.jdx.dev/). Install
dependencies and start the dev server:

```sh
mise exec -- pnpm install
mise exec -- pnpm run dev
```

Production deploy: see [deploy-to-production](.agents/skills/deploy-to-production/SKILL.md).

PRs are welcome.

## Tech

- TypeScript, [Preact](https://preactjs.com/) (`@preact/signals`),
  [Tailwind CSS v4](https://tailwindcss.com/), and [Vite](https://vite.dev/)
  (landing page prerendered at build time)
- [Chart.js v4](https://www.chartjs.org/) for charts,
  [Leaflet](https://leafletjs.com/) for the map, and [Zod](https://zod.dev/)
  (`zod/mini`) for external data validation
- [Oxc](https://oxc.rs/) (`oxlint`, `oxfmt`) and [Playwright](https://playwright.dev/)

## Tests

Install Chromium once with `mise exec -- pnpm exec playwright install chromium`,
then run formatting, linting, type checking, and Playwright tests:

```sh
mise exec -- pnpm test
```

Playwright starts its own servers on ports 8491 and 8492 (desktop, mobile, and
production build) and blocks external requests. Enable tracing with
`mise exec -- pnpm run test:e2e --trace=on`.
