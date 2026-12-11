# AGENTS.md

LinkCard is a link-in-bio service: users register, build a public card with links and custom styles, and share it by URL or QR code.

## Stack and layout

- `client/`: Next.js 16 (App Router), React 19, TypeScript, SCSS modules, TanStack Query, Zustand, react-hook-form with Zod, next-intl.
- `server/`: the API in `app/`, its tests in `test/`. ASP.NET Core on .NET 10, EF Core with PostgreSQL, ASP.NET Identity with JWT, FluentValidation, Mapster, S3 storage for images (SeaweedFS locally).
- `docker-compose.dev.yaml`: development with hot reload. Variables live in `.env`; `.example.env` lists them.
- `docker-compose.prod.yaml`: production behind Caddy (`Caddyfile`). Variables live in `.env.prod`; `.example.env.prod` lists them. The domain is set only in `ORIGIN_WEBSITE`.
- `docker-compose.test.yaml` with `e2e/`: the regression stand, the production stack with throwaway data (`e2e/stand.env`), Mailpit and Playwright.

## Commands

| Task            | Command                                                                                              |
| --------------- | ---------------------------------------------------------------------------------------------------- |
| Run dev         | `docker compose -f docker-compose.dev.yaml up --build` (add `-V` after changing client dependencies) |
| Run prod        | `docker compose -f docker-compose.prod.yaml --env-file .env.prod up --build`                         |
| Build client    | `npm run build` in `client/`                                                                         |
| Lint client     | `npm run lint` in `client/`                                                                          |
| Format client   | `npm run format` in `client/`                                                                        |
| Build server    | `dotnet build` in `server/`                                                                          |
| Add a migration | `dotnet tool restore` once, then `dotnet ef migrations add <Name> --project app` in `server/`        |
| Test server     | `dotnet test` in `server/` (Docker must be running)                                                  |
| Test client     | `npm test` in `client/`                                                                              |
| Test end to end | `node e2e/run.mjs` (builds the stand, runs it and removes it)                                        |

## Tests

- Every fixed bug gets a test that failed before the fix.
- Test behaviour through public interfaces. Server unit tests are in `server/test/Unit/`; integration tests in `server/test/Integration/` run the real API against PostgreSQL, SeaweedFS and Mailpit containers without mocks, with the same image versions as `docker-compose.prod.yaml`.
- Client tests sit next to the code (`*.test.ts`). The network is faked with MSW through `src/test/server.ts`.
- End-to-end tests find elements by role and name in English, so they survive a redesign.
- The `@playwright/test` version in `e2e/package.json` must match the image tag in `e2e/Dockerfile`.
- CI (`.github/workflows/ci.yml`) runs on `dev` and `main`; the stand runs on pull requests into `main`.

## How it fits together

- Login, registration, refresh, logout and password reset go through Next route handlers in `client/src/app/api/auth/`. They keep the refresh token in an httpOnly cookie.
- Other browser requests call the API directly through `client/src/lib/clientApi.ts` with the access token, which is held in memory.
- The client is built with webpack only (`--webpack` in the npm scripts): Turbopack misses file changes from a Windows bind mount in Docker.
- Route protection is in `client/src/proxy.ts` (Next 16 name for middleware). `params`, `cookies()` and `headers()` are async.
- Images go to any S3-compatible storage configured by the `S3_*` variables; Compose runs SeaweedFS as `storage`, so run the server through Docker Compose.

## Conventions

- **Translations:** no UI text in components. Add keys to all four files in `client/locales/` (`en`, `uk`, `es`, `fr`). The locale comes from a cookie, not from the URL. Zod messages are keys in the `Validation` namespace, rendered through `hooks/useValidationError.ts`.
- **API input:** unknown JSON fields are rejected, so a new field needs a DTO property. Enums are serialized as strings. Validators live in `server/app/Validation/` and run through `ValidationFilter`.
- **API errors:** throw the exceptions from `server/app/Common/Exceptions/`; `ExceptionHandlingMiddleware` maps them to status codes.
- **Styles:** colors, radii and breakpoints come from `client/src/styles/_variables.scss`.
- **Code size:** write only what the task needs. Reuse project code, the standard library and existing dependencies before adding anything.
- **Comments:** none by default. Explain only a non-obvious reason; no TODO comments or commented-out code.

## Git

- Work on `dev`; `main` is the release branch.
- Commit every change separately and keep commits small: one logical change per commit.
- The message is a single line in English: `<type>: <description>`, where type is `feat`, `fix`, `chore`, `test`, `ci` etc.
- Add nothing else to the message: no body, no extra notes, no `Co-Authored-By` or other AI attribution trailers.
- Never commit `.env` files or `.claude/settings.local.json`.

## More context

- Stack guides for agents are in `.claude/skills/*/SKILL.md` (React and Next.js performance, modern web, ASP.NET Core Web API, EF Core queries). Read the one that matches the task.
- If `.devnotes/TODO.md` exists (local, not in git), it holds the current roadmap. Tick items there as you finish them.
