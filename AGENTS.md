# Project guidance

Coding rules for AI agents and humans alike.

## Mobile first

Mobile usage is the most important use case: skydivers check the weather on
their phones at the dropzone. Design for small touch screens first, and check UI
changes at phone width (360px) as well as on desktop.

## Translations

When adding or updating translations, update all other language translations to
match in the same change. Keep translation keys and meanings consistent across
all supported languages.

## Architecture

TypeScript, Preact with JSX, `@preact/signals` and Vite. `index.html` is the
landing page and `dz/index.html` the weather page; both are Vite entry points.

- `src/landing`: landing page and dropzone creation. `vite/prerenderLanding.ts`
  renders `LandingPage` into `index.html` for search engines, and the browser
  hydrates it. The first render must therefore not depend on browser state such
  as the URL, storage or language; apply those after hydration.
- `src/app`: weather page composition, menus and startup.
- `src/state`: query string, saved dropzones, theme and animation signals.
- `src/weather`: weather signals, refresh orchestration, calculations and UI.
  `src/weather/providers` only fetches and parses.
- `src/map`: map UI (`DropzoneMap` and its `use*` hooks) and drift calculations.
- `src/manual`: manual mode and observation overrides.
- `src/shared`: reusable UI and helpers.
- `src/i18n`: translations.
- `src/headInit.ts`: inlined into both pages to set the theme before first paint.

Importing a module must not start listeners or polling; `src/app/start.ts` does
that. Import with the `#app/` alias and the file extension. Keep types in the
module that owns them.

## Code style

Write code to be read, not to be short. `pnpm run lint` (oxlint) enforces the
rules marked with (lint).

- Always use braces, also for one-line `if` bodies (lint).
- Separate logical steps with blank lines. Keep a guard next to the value it
  checks.
- No nested ternaries (lint). Use `if` with early returns, a `switch`, a lookup
  object or a named function.
- Do not shadow names (lint). Name the inner value for what it is, for example
  `current` in a state updater.
- Give long conditions and formulas a name through an intermediate constant or a
  small function. Use `src/shared/angles.ts` for angle conversions.
- Declare state and refs before the functions that use them.
- Functions do one thing. Split hooks and components by responsibility instead
  of letting them grow, but do not split simple, linear JSX just for length.
- Do not repeat markup or calculations; extract a component or a helper.
- Comments explain why, not what.
- Do not swallow errors silently. Log unexpected ones with `console.warn` or
  `console.error`, also when the UI shows a message or a fallback. Ignore only
  expected, harmless failures such as an aborted request, and explain why in a
  comment. Do not turn a failed request or invalid response into an empty value
  without logging it.

### Types

- No type assertions: `as`, `<T>value`, non-null `!`, `any` and `@ts-ignore` are
  denied (lint). `as const` is allowed. Do not disable these rules, and do not
  use `z.custom<T>()` without a check, which is an assertion in disguise.
- Parse data from outside the program with a Zod schema: API responses, storage
  and URL parameters. Import `z` from `zod/mini`, never from `zod` (lint), to
  keep the bundle small. Its API is functional: `z.optional(schema)`,
  `schema.check(z.minimum(0))`. Infer the type with `z.infer` instead of declaring it
  twice.
- For values created in our own code, use annotations, type parameters such as
  `useState<T>()`, `satisfies`, type guards or `instanceof`. Zod is not needed.

## Styles

Each component imports its own `Component.css`, which wraps its rules in
`@layer components { @scope (.ComponentName) { … } }`. Put the matching class on
the component's root element and never use one scope name for two elements. Add
`to (.ComponentName-end > *)` to keep rules out of supplied children. Prefix
keyframe names, because `@scope` does not isolate them.

Users can write their own CSS against existing IDs and classes, so keep those.
Colors, fonts and spacing come from the variables in `src/styles/base.css`;
canvas and map code reads them with `getTheme()` in `src/styles/tokens.ts`.

Tooltips use the `data-tooltip` attribute, not `title`.

## Tooling

Use mise to select Node from `devEngines.runtime` and pnpm from `packageManager`
in `package.json`. `mise.toml` enables reading these version declarations.
Run project scripts with `mise exec -- pnpm run <script>` (for example, `tsc`).

- `dev`: Vite dev server.
- `build`: production site into `dist`.
- `lint`: oxlint, configured in `.oxlintrc.json`.
- `tsc`: type check the app and the tests.
- `test`: format, lint, type check and run the Playwright tests. They start their
  own servers on ports 8491 and 8492, with a separate Vite cache directory, so
  `hyppykeli.service` can keep running on 8488. A dev server already running on
  8491 is reused, and editing `src` during a run reloads pages under test.

## Local runtime

The app is served by the user systemd unit `hyppykeli.service`, defined in
`/home/esamatti/.config/systemd/user/hyppykeli.service`.

- Working directory: `/home/esamatti/code/hyppykeli`
- Commands: `mise exec -- pnpm exec vite build`, then
  `mise exec -- pnpm exec vite preview --host 0.0.0.0 --port 8488 --strictPort`
- Local URL: `http://localhost:8488` (listens on all network interfaces)
- Proxied URL: `https://hyppykeli.lab.esamatti.fi`, allowed by
  `server.allowedHosts` in `vite.config.ts`

It serves the production build in `dist`, not the sources, and builds it on every
start. Source changes show up only after a restart, or after
`mise exec -- pnpm run build` and a page reload. The Playwright tests also
rebuild `dist`. Use the `dev` script on another port for live updates.

Always update the service after finishing changes to the app, so that it serves
the current version: run `systemctl --user restart hyppykeli.service`, which also
rebuilds, and check that it started with
`systemctl --user status hyppykeli.service`.
