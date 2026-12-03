# AGENTS.md

Guidance for coding agents working in this repository.

## Overview

Sofie Monitor is a small monitoring service for [Sofie](https://github.com/nrkno/sofie-core) instances, built with Express 4 and TypeScript. It renders HTML on the server with Pug views and has a little client-side TypeScript and SCSS. It stores data locally with NeDB (`@seald-io/nedb`) and talks to sofie-core instances over HTTP using `node-fetch` v2.

- Node >= 20 (CI uses 20.x; the Docker image uses `node:24`)
- Package manager: **yarn v1** (`yarn.lock`). Don't use npm or pnpm.

## Commands

| Task                       | Command                                    |
| -------------------------- | ------------------------------------------ |
| Install                    | `yarn`                                     |
| Build everything to `dist/` | `yarn build` (sass → server tsc → client tsc → copy static assets) |
| Run the built server       | `yarn start` (same as `node dist/server.js`; build first) |
| Dev watch loop             | `yarn watch`                               |
| Tests (Jest + ts-jest)     | `yarn test`                                |
| Single test file           | `yarn jest test/serverStatus.test.ts`      |
| Lint / autofix             | `yarn lint` / `yarn lint-fix`              |
| Dependency audit + licenses | `yarn validate:dependencies`              |

CI (`.github/workflows/node.yaml`) runs `yarn lint`, `yarn build`, `yarn test` and `yarn validate:dependencies`. Run the first three before you call a change done.

## Environment variables

- `SOFIE_MONITOR_PORT`: HTTP port (default `3000`). Change it to run alongside a local sofie-core.
- `DEBUG=true`: debug-level console logging. Outside production the default level is `warn`. With `NODE_ENV=production`, only errors are logged, as JSON.
- `CONTROL_SUB_DEVICES_CONFIG_PATH`: JSON file of sub-devices for the `/coreControl` page. `yarn watch` points this at `control-sub-devices-example.json`.
- `src/app.ts` sets `NODE_TLS_REJECT_UNAUTHORIZED=0` on purpose, so the service accepts self-signed sofie-core certificates. Don't remove it unless you're asked to.

## Layout

- `src/server.ts`: starts the HTTP listener.
- `src/app.ts`: builds and exports the Express app (tests import it). It registers all routes and the `?refresh=<seconds>` middleware.
- `src/controllers/`: HTML page handlers that render `views/*.pug`. Each one exposes a `registerXHandler(app)` function.
- `src/api/`: REST endpoints under `/api` (`registerApiHandlers` → `serviceMessages`, `sofieInstances`, `coreControl`).
- `src/data/<entity>/`: `<Entity>.ts` holds the type, `dataStore.ts` the NeDB persistence (writes `data/*.db`, which is gitignored), and `api.ts` the domain functions. Callers use `api.ts`, not `dataStore.ts`.
- `src/distribution/`: sends service messages to sofie-core instances using Command/Processor jobs that retry on failure.
- `src/agents/sofie-core/sofieCoreAgent.ts`: HTTP client for sofie-core. It treats redirects as errors because sofie-core answers unknown paths with a redirect to its index page and a 200 status.
- `src/lib/lib.ts`: shared helpers such as `getServerData` and `getQuerystringParamValues`. These handle the common `?servers=host1,host2` query parameter.
- `src/middleware/autoaddInstances.ts`: adds hosts from `?servers=` to the instance registry.
- `src/util/`: `logger.ts` (winston), `callAsyncAsCallback.ts`, `flatten.ts`.
- `src/public/`: browser code. It has its own `src/public/tsconfig.json` (ESM, DOM lib), SCSS entry `css/main.scss`, and vendored jQuery, Bootstrap and fonts. `tsconfig.server.json` excludes it.
- `views/`: Pug templates and `partials/`.
- `test/`: Jest tests (`*.test.ts`), using `test/tsconfig.json`.

## Conventions

- Formatting: tabs at width 4. JSON, YAML, Markdown and Pug use 2 spaces (`.editorconfig`). Prettier and ESLint configs come from `@sofie-automation/code-standard-preset`: no semicolons, single quotes, trailing commas.
- Route handlers wrap async functions with `callAsyncAsCallback` from `src/util/callAsyncAsCallback.ts`. Don't hand an async function straight to Express. See `src/app.ts` and `src/controllers/coreControl.ts`.
- Log with the default export of `src/util/logger.ts`, not `console`.
- Modules list their exports near the top, e.g. `export { create, remove, list }`.
- The Husky pre-commit hook runs lint-staged, which formats with Prettier and runs ESLint `--fix`.
- Commit messages follow conventional-commit style (`feat:`, `fix:`, `ci:`, `chore:` …).

## Testing patterns

- Send requests to the app with `supertest`: `import app from '../src/app'`.
- Mock outbound HTTP with `jest.mock('node-fetch')`, and build real responses with `jest.requireActual('node-fetch').Response`.
- Mock persistence with `jest.mock('../src/data/sofieInstances/dataStore.ts')`, which uses `src/data/sofieInstances/__mocks__/dataStore.ts`, so tests never write NeDB files.
- Check rendered HTML with `JSDOM`. See `test/serverStatus.test.ts` for an example.

## Gotchas

- Don't edit vendored third-party assets: `src/public/css/lib/`, `src/public/css/themes/`, `src/public/js/lib/`, `src/public/fonts/`.
- `dist/`, `coverage/` and `data/*.db` are generated. Don't commit them.
- The default branch is `main`. Pushes to `main`, `release<N>` branches and tags trigger the DockerHub publish in `node.yaml`.
