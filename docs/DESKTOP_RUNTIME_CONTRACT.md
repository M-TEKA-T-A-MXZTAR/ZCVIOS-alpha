# ZCVIOS Desktop Runtime Contract

**Status:** Active from P0.4D  
**Established:** 2026-07-05  
**Product direction:** Desktop-first local application

## Purpose

ZCVIOS v2.0 is a desktop-first local program. The installed user experience is:

```text
launch ZCVIOS desktop app
→ local runtime starts safely
→ local database is available
→ desktop shell displays the UI
→ user works without manually opening a browser
```

The desktop application is the product surface. Browser rendering, Next routes, and HTTP integration tests may remain useful implementation details, but they are not the user-facing requirement for normal installed use.

## Product authority

The desktop shell owns the visible workspace and the installed launch path.

A future release candidate must not require the operator to manually run:

```bash
npm run dev
npm run start
```

for ordinary installed use.

The current Tauri shell is allowed to host or reuse an internal UI layer, but the operator should experience ZCVIOS as a local desktop application rather than a browser site or SaaS dashboard.

## Local runtime responsibilities

The desktop shell must eventually own these startup and shutdown responsibilities:

1. Resolve the application data directory.
2. Select or create the local SQLite database.
3. Apply local migrations safely and transactionally.
4. Start any required local runtime without exposing it as a manual operator step.
5. Display startup progress in the desktop window.
6. Display actionable startup errors with retry or recovery guidance.
7. Open the UI inside the desktop window.
8. Shut down child processes cleanly.
9. Preserve local data across restarts.

P0.4D records the contract and audits the current boundary. It does not complete every runtime responsibility.

## Local database ownership

The local database is operator-owned application data.

Requirements:

- local SQLite data is stored under the desktop application-data directory unless a later controlled setting explicitly changes it
- database creation and migration are desktop-runtime responsibilities
- first-run setup must not silently write to an unsafe or unclear location
- startup errors must identify whether the failure is path resolution, directory creation, database opening, migration, or profile bootstrap
- repair or migration of existing operator data requires a separate backup-controlled milestone when data risk is non-trivial

The existing Tauri persistence layer already creates the application-data directory, opens `zcvios.sqlite3`, applies migration history, and returns schema/bootstrap status to the desktop UI.

## Browser rendering as implementation detail

Next/browser code may remain in the repository while it provides useful rendering, route, auth, or integration-test coverage.

Rules:

- UI copy should describe local desktop operation where that is the intended meaning
- browser-only wording such as “open in browser,” “web app,” “site,” or “cloud account” must not define the product direction
- authentication/session logic may remain until a clear local-profile replacement exists
- external OAuth must remain optional and disabled unless deliberately configured
- no cloud sync or SaaS dependency is introduced by this contract

## First-run expectations

On first launch, the desktop app should move toward this sequence:

1. Show that ZCVIOS is starting locally.
2. Resolve the local application-data directory.
3. Create or open the SQLite database.
4. Apply migrations.
5. Create or load the local owner profile.
6. Display the operator baseline or local onboarding surface.
7. Let the operator inspect the local data folder.

The current shell already reports SQLite persistence status, schema version, migration count, local profile state, operator-baseline state, and the data-folder path.

## Testing expectations

`npm run test:core` must cover deterministic contracts that do not require a listening application server.

`npm test` runs authenticated integration tests against an already running local app runtime. It does not start Next automatically in P0.4D.

Integration tests must be explicit. They require:

```bash
ZCVIOS_TEST_BASE_URL=http://127.0.0.1:3000
```

Tests that modify stored data also require:

```bash
ZCVIOS_TEST_DATABASE_PATH=/absolute/path/to/disposable/test.sqlite
```

Recommended integration sequence for a disposable local test database:

```bash
mkdir -p tmp
DATABASE_URL=file:./tmp/zcvios-integration.sqlite npm run prisma:push
DATABASE_URL=file:./tmp/zcvios-integration.sqlite npm run seed
DATABASE_URL=file:./tmp/zcvios-integration.sqlite NEXTAUTH_SECRET=local-test-secret NEXTAUTH_URL=http://127.0.0.1:3000 npm run dev
```

Then, from another terminal:

```bash
ZCVIOS_TEST_BASE_URL=http://127.0.0.1:3000 ZCVIOS_TEST_DATABASE_PATH=./tmp/zcvios-integration.sqlite npm test
```

If the base URL is not configured or not reachable, the tests must fail with a helpful contract message rather than a confusing connection-refused traceback.

## Explicit exclusions

P0.4D does not include:

- full native UI rewrite
- Electron/Tauri framework replacement
- public installer packaging
- auto-update system
- cloud sync
- new AI features
- currency or locale work
- new business workflows
- large visual redesign
- dependency changes
- removal of existing authentication/session logic
- automatic startup of the Next runtime by the integration test harness

## Remaining work before a v2.0 release candidate

Before v2.0 release-candidate status, ZCVIOS still needs a bounded implementation plan for:

- installed launch command or launcher packaging
- local runtime process ownership if a child server remains necessary
- safe database selection and backup posture
- migration rollback or recovery messaging
- local-profile replacement or reconciliation for browser-era auth/session logic
- clean shutdown of any child processes
- operator-facing startup progress states
- integration-test automation that can optionally start and stop its own disposable runtime
