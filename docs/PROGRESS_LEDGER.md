# ZCVIOS Progress Ledger

**Status:** Authoritative status and evidence record  
**Established:** 2026-07-01  
**Initial baseline commit:** `bbf8c002dd9d63c5cbdd5c20786898409c012e8b`  
**Build-order authority:** [Master Build Plan](MASTER_BUILD_PLAN.md)

## Purpose

This ledger records what ZCVIOS has actually completed, what is active, what is blocked, and what evidence supports each status.

The ledger is append-only in meaning:

- do not rewrite history to make the past appear cleaner
- append corrections and link them to the earlier entry
- source presence and PR prose are evidence of intent, not proof of verification
- record CI, local, persistence, package, and manual evidence separately
- update this ledger in every meaningful milestone PR

## Status vocabulary

| Status | Meaning |
|---|---|
| Proposed | Defined but not approved for active work |
| Active | Current bounded work is underway |
| Blocked | A named dependency prevents progress |
| Implemented | Source exists; full acceptance gate has not passed |
| Verified | Relevant acceptance evidence has passed |
| Merged | PR merged; workflow may still need verification |
| Test build | Controlled native artifact, not a supported release |
| Supported | Complete platform/release gate passed |
| Deferred | Intentionally postponed with reason |
| Superseded | Replaced but retained for history |

## Current checkpoint

| Field | Value |
|---|---|
| Audited main | `bbf8c002dd9d63c5cbdd5c20786898409c012e8b` |
| Latest merged milestone PR | #78 |
| Current main merge commit | `4ff03798110cdbfa97ab0e4f69e86e2e118ef30b` |
| Active reliability work | Draft PR #79 / `fix/scenario-language` — non-predictive scenario contract |
| Browser runtime | Operational alpha; reliability repair required |
| Desktop runtime | M8.1 operator baseline implemented; parity incomplete |
| Linux packaging | Debian/AppImage test-build capability |
| Windows packaging | Planned |
| macOS packaging | Planned |
| Desktop AI | Planned; no provider runtime implemented |
| Active critical path | P0.3 metric correctness — resolve AUD-022 scenario language |
| Supported public release | None |

## Historical milestone register

| PR | Milestone | Recorded result | Current classification |
|---:|---|---|---|
| #55 | Desktop migration foundation | Added migration, parity, ownership, and release plans | Merged |
| #56 | Core calculation extraction | Moved deterministic calculations toward pure TypeScript | Merged; correctness audit required |
| #57 | Workflow calculation extraction | Separated mission/report calculations | Merged; parity fixtures incomplete |
| #58 | Application repository boundaries | Introduced service/repository separation | Merged |
| #59 | Active profile identity | Added delivery-neutral profile contract | Merged |
| #60 | Tauri React shell | Added native window, navigation, error boundary, and folder action | Merged / Implemented |
| #61 | Desktop SQLite persistence | Added Rust adapter, migrations, local-owner, and tests | Merged / Verified foundation |
| #62 | Linux identity and package metadata | Added executable, GTK identity, icon, and verifier | Merged / Implemented |
| #63 | Linux test packages | Added `.deb`/AppImage build, inspection, launch, and persistence tests | Merged / Test build |
| #64 | Local operator baseline | Added schema v2, editable baseline, validation, and persistence coverage | Merged / Implemented |
| #65 | Local-first AI direction | Defined deterministic/Ollama/Gemini/OpenAI architecture | Merged / Planned architecture |
| #66 | Three-platform requirements | Defined Linux, Windows, and macOS product gates | Merged / Planned architecture |
| #67 | Unreadable AI-key resilience | Optional-key failure now falls back to deterministic operation | Merged; CI passed |
| #68 | Master build plan and progress ledger | Added audit, plan, ledger, and README links | Merged / P0.1 complete |
| #69 | Repository hygiene and test isolation | Added portable Python discovery, generated-file enforcement, and disposable integration databases | Merged / P0.2A complete |
| #70 | Offline-safe root typography | Removed Google font retrieval and added source verification | Merged / P0.2B implemented; network-disabled build proof pending |
| #71 | CI policy and cost control | Consolidated root CI, pinned actions, bounded jobs, and cancelled stale runs | Merged / P0.2C complete |
| #72 | Shared Node and React alignment | Pinned Node 22.18.0, aligned React, and added toolchain policy verification | Merged / P0.2D1 complete |
| #75 | Zero-hour report correction | Removed fictitious report hours and added deterministic no-log fixtures | Merged / AUD-001 partially resolved |
| #76 | Neutral zero-baseline strategy slope | Removed residual synthetic hours and false negative zero-baseline slopes | Merged / AUD-001 resolved |
| #77 | Focused execution category contract | Defined `LEVER` plus `ASSET_BUILD`, aligned names, history, reports, and fixtures | Merged / AUD-002 resolved |
| #78 | Explicit metric availability | Distinguished missing inputs from recorded zero and added availability statuses | Merged / P0.3 availability contract |

## PR #67 evidence record

| Field | Record |
|---|---|
| Title | Handle unreadable stored OpenAI keys in mission and revenue RPC routes |
| Merge commit | `bbf8c002dd9d63c5cbdd5c20786898409c012e8b` |
| Final head | `fa0fc39a3d8ba84affc9f3e15f92204b49598e9d` |
| GitHub checks | Dependency review passed; `zcvios-ci` passed |
| Result | Deterministic mission/revenue flows survive unreadable optional-key ciphertext |
| Remaining risk | UI can still report a saved but unusable key; test mutates shared `dev.db`; bytecode files entered the PR |

## Current capability register

| Capability | Browser | Desktop | Status note |
|---|---|---|---|
| Operator baseline | Implemented | Implemented locally | Desktop M8.1 |
| Work logging | Add/list | Not implemented | Domain/date repair required first |
| Weekly revenue | Implemented | Baseline only | Desktop history planned |
| Weekly lever | Deterministic plus optional OpenAI | Not implemented | Metric/domain repair required |
| Daily mission | Template/AI/reset | Not implemented | Desktop M8.6 |
| Pause mode | Implemented with validation gap | Not implemented | Reliability repair required |
| Weekly/monthly reports | Zero-hour, focused-category, and availability contracts merged; scenario contract active | Not implemented | P0.3 active |
| Export | JSON but incomplete/unversioned | Not implemented | Blocked by P0.6 |
| Backup/import | Incomplete | Not implemented | Required before browser retirement |
| Local Ollama | Not implemented | Not implemented | Phase 4 |
| Gemini | Not implemented | Not implemented | Phase 4 |
| OpenAI | Direct legacy adapter | Not implemented | Provider-neutral migration planned |
| Linux packages | Not applicable | `.deb` and AppImage test builds | Test build |
| Windows packages | Not applicable | Not implemented | Planned |
| macOS packages | Not applicable | Not implemented | Planned |

## Audit finding register

Full analysis: [State-of-System Audit — 2026-07-01](STATE_OF_SYSTEM_AUDIT_2026-07-01.md)

| ID | Severity | Summary | Status | Target |
|---|---|---|---|---|
| AUD-001 | P1 | Reports fabricate one hour when none is logged | Resolved by PRs #75 and #76 | P0.3 |
| AUD-002 | P1 | Focused-work category definition conflicts | Resolved by PR #77 | P0.3/P0.7 |
| AUD-003 | P1 | Revenue save and strategy calculation are not atomic | Proposed | P0.5 |
| AUD-004 | P1 | Date-only/time-zone/DST contract is unsafe | Proposed | P0.4 |
| AUD-005 | P2 | Past custom pause dates accepted | Proposed | P0.5 |
| AUD-006 | P1 | Export omits an owned record | Proposed | P0.6 |
| AUD-007 | P2 | Catch-all responses misreport failures | Proposed | P0.5 |
| AUD-008 | P2 | Unusable saved AI key lacks health state | Proposed | P0.5 |
| AUD-009 | P2 | Browser AI is provider-specific | Deferred | Phase 4 |
| AUD-010 | P1 | Documents say six levers; code defines eight | Decision required | P0.7 |
| AUD-011 | P1 | Multiple plans claim authority | Resolved by PR #68 | P0.1 |
| AUD-012 | P1 | Browser/desktop authority is unclear | Partially resolved by PR #68 | P0.1/P0.7 |
| AUD-013 | P2 | Product/package versions conflict | Proposed | P0.7 |
| AUD-014 | P1 | Root tests use a machine-specific Python path | Resolved by PR #69 | P0.2 |
| AUD-015 | P1 | Ignore rules malformed; bytecode tracked | Resolved by PR #69 | P0.2 |
| AUD-016 | P1 | Regression test mutates shared `dev.db` | Resolved by PR #69 | P0.2 |
| AUD-017 | P2 | Root CI policy is costly and inconsistent | Resolved by PR #71 | P0.2 |
| AUD-018 | P2 | Toolchain and Prisma versions drift | Node/React alignment merged in PR #72; Prisma/desktop lockfile follow-up remains | P0.2/P0.7 |
| AUD-019 | P2 | Remote fonts weaken reproducible/offline builds | Implemented by PR #70; offline build proof pending | P0.2 |
| AUD-020 | P1 | Currency and locale are not authoritative data | Decision required | P0.4 |
| AUD-021 | P2 | Work logs are not full CRUD | Proposed | P0.7/P1.3 |
| AUD-022 | P2 | Projection language risks predictive claims | Active in draft PR #79 | P0.3 |
| AUD-023 | P2 | Export has no schema/application version | Proposed | P0.6 |
| AUD-024 | P3 | Public description/topics are stale | Proposed | P0.7 |
| AUD-025 | P2 | Changelog/release notes omit desktop programme | Proposed | P0.7 |

## Decision register

| ID | Decision | Status |
|---|---|---|
| DEC-001 | Desktop is the intended primary delivery target | Approved |
| DEC-002 | Browser remains a temporary behavioural reference until parity/import/rollback proof | Approved |
| DEC-003 | Deterministic mode is mandatory and authoritative | Approved |
| DEC-004 | Linux, Windows, and macOS are equal intended targets | Approved |
| DEC-005 | Provider order: Off → Ollama → Gemini → OpenAI | Approved as planned architecture |
| DEC-006 | Do not silently bundle/install Ollama or model weights | Approved |
| DEC-007 | One bounded outcome per PR | Approved |
| DEC-008 | Do not label a platform Supported without complete native evidence | Approved |
| DEC-009 | Master plan controls order; progress ledger controls status | Approved by merged PR #68 |
| DEC-010 | Focused execution includes `LEVER` and `ASSET_BUILD`; total execution includes all categories | Approved by merged PR #77 |
| DEC-011 | Missing revenue or hours return null with explicit status; recorded zero remains available | Approved by merged PR #78 |
| DEC-012 | Scenario ranges are illustrative sensitivity calculations, not forecasts or guarantees | Active in draft PR #79 |

## Active queue

| Order | Work item | Status | Exit condition |
|---:|---|---|---|
| 1 | P0.1 planning controls | Merged / complete | Audit, plan, ledger linked and merged |
| 2 | P0.2 repository hygiene and reproducible verification | Partially complete — AUD-018 lockfile and AUD-019 network-disabled proof remain | Residual evidence completed in separate bounded work |
| 3 | P0.3 metric correctness | Active — non-predictive scenario contract in draft PR #79 | Scenario bounds and language fixtures pass |
| 4 | P0.4 date/currency contracts | Blocked by P0.3 decisions | Date/time-zone/currency fixtures pass |
| 5 | P0.5 route atomicity/errors | Blocked | Partial-failure and typed-error tests pass |
| 6 | P0.6 export/privacy portability | Blocked | Complete versioned export/deletion proof |
| 7 | P0.7 domain/version/docs alignment | Blocked | No authoritative contradictions |
| 8 | Phase 1 desktop workflows | Blocked by Phase 0 | Deterministic desktop loop complete |

## Initial ledger entries

### LED-2026-07-01-001 — State audit initiated

- **Status before:** No single current repository-wide audit
- **Change:** Inspected PR #67, metadata, core/browser/desktop paths, workflows, documents, packaging, AI, and platform plans
- **Status after:** 25 findings classified
- **Unresolved risk:** Source inspection and CI evidence do not replace local executable testing
- **Next allowed action:** Complete planning-control documents

### LED-2026-07-01-002 — PR #67 evidence corrected

- **Status before:** PR prose suggested build/core checks remained blocked
- **Correction:** Final PR head shows dependency review and `zcvios-ci` success
- **Status after:** Stale local notes are separated from final GitHub evidence
- **Next allowed action:** Repair portability and test isolation separately

### LED-2026-07-01-003 — Metric defect recorded

- **Finding:** Weekly/monthly report code substitutes one hour when no focused hours exist
- **Status after:** AUD-001 registered as P1 confirmed defect
- **Next allowed action:** P0.3 after P0.2 makes verification reproducible

### LED-2026-07-01-004 — Planning authority established on branch

- **Status before:** Multiple plans could compete for build order
- **Change:** Added state audit, master build plan, and progress ledger on `docs/master-build-plan-ledger`
- **Status after:** P0.1 Active pending review and merge
- **Next allowed action:** Link documents from README, review documentation-only diff, open draft PR

### LED-2026-07-01-005 — Planning-control PR opened

- **Milestone:** P0.1
- **Change:** Opened draft PR #68, `Establish master build plan and progress ledger`
- **PR head before this ledger update:** `ad83a4a9b224d74a44e43e40765348f515a90f5d`
- **Scope evidence:** Three new control documents and README links only
- **Status after:** Active / draft review
- **Unresolved risk:** Documentation requires review; no runtime defect is fixed by this PR
- **Next allowed action:** Inspect PR checks and review comments once, then repair documentation findings only

### LED-2026-07-01-006 — Planning controls merged

- **Milestone:** P0.1
- **Status before:** PR #68 active
- **Change:** PR #68 merged
- **PR / commit:** #68 / `438a82a48490651d5d4e7f7e54039e81b72c6d7e`
- **Verification performed:** GitHub merge state confirmed; four-document scope retained
- **Status after:** P0.1 Merged / complete
- **Unresolved risk:** Planning documents describe, but do not themselves fix, runtime defects
- **Next allowed action:** Begin P0.2 repository hygiene and reproducible verification

### LED-2026-07-01-007 — Repository hygiene slice opened

- **Milestone / audit IDs:** P0.2; AUD-014, AUD-015, AUD-016
- **Status before:** P0.2 blocked by planning controls
- **Change:** Opened draft PR #69, `Repair repository hygiene and isolate integration tests`
- **PR / branch:** #69 / `fix/repository-hygiene-portable-tests`
- **Verification requested:** repository hygiene verifier, deterministic checks, isolated Prisma migration/seed/build, portable `npm test`, dependency review
- **Status after:** P0.2 Active — first bounded slice
- **Unresolved risk:** Offline font build, CI cost policy, and toolchain alignment remain separate P0.2 follow-ups
- **Next allowed action:** Inspect PR #69 checks and review findings; fix only this slice before merge

## Entry template

```markdown
### LED-YYYY-MM-DD-NNN — <title>

- **Milestone / audit IDs:**
- **Status before:**
- **Change:**
- **PR / commit:**
- **Verification performed:**
- **Status after:**
- **Unresolved risk:**
- **Next allowed action:**
```

## Correction template

```markdown
### COR-YYYY-MM-DD-NNN — Correction to <entry ID>

- **Original statement:**
- **Corrected statement:**
- **Reason / evidence:**
- **Effect on plan or status:**
```

### LED-2026-07-01-008 — PR #69 review defects accepted for repair

- **Milestone / audit IDs:** P0.2; AUD-014, AUD-015, AUD-016
- **Status before:** PR #69 draft review found unresolved defects in the first repository-hygiene slice
- **Change:** Copilot review identified three valid follow-up defects: Python discovery only checked executable availability instead of Python 3 capability; the repository-hygiene verifier did not cover every generated artifact it claimed to guard; and the README instructed local Prisma users to rely on `.env.local`, which Prisma CLI does not reliably consume as its root database configuration
- **PR / commit:** #69 / review follow-up pending repair commit
- **Verification performed:** Review threads inspected; branch scope compared with `origin/main`; all three findings accepted for repair
- **Status after:** PR #69 remains unmerged and pending verification after the accepted review repairs
- **Unresolved risk:** Final local verification and post-fix review evidence still required before merge readiness can be claimed
- **Next allowed action:** Apply the narrow repairs, rerun required verification, and report the resulting evidence without widening scope

### LED-2026-07-02-009 — Repository hygiene slice merged

- **Milestone / audit IDs:** P0.2A; AUD-014, AUD-015, AUD-016
- **Status before:** PR #69 remained pending after accepted review repairs
- **Change:** The narrow review repairs were completed and PR #69 merged without widening the repository-hygiene and test-isolation scope
- **PR / commit:** #69 / `fd399eabc761a235e76d7dab1fad56016981fef1`; final head `843c1c9058cd1d7c392ee23513611fe523965f9e`
- **Verification performed:** Dependency review, `zcvios-desktop-shell-ci`, `zcvios-ci`, and `zcvios-linux-package-ci` all completed successfully on the final PR head
- **Status after:** P0.2A Merged / complete; AUD-014, AUD-015, and AUD-016 resolved
- **Unresolved risk:** AUD-019, AUD-017, and AUD-018 remain separate bounded P0.2 follow-ups
- **Next allowed action:** Begin P0.2B offline and reproducible root-build work for AUD-019

### LED-2026-07-02-010 — Offline and reproducible root-build slice opened

- **Milestone / audit IDs:** P0.2B; AUD-019
- **Status before:** PR #69 is merged; the browser root still imports Google-hosted fonts through `next/font/google`; the current checkpoint had not yet recorded the PR #69 merge
- **Change:** Created `fix/offline-reproducible-root-build`, removed the remote font helper, introduced system-font stacks, added focused static verification, and opened draft PR #70
- **PR / branch:** #70 / `fix/offline-reproducible-root-build`
- **Verification performed:** Confirmed `main` equals PR #69 merge commit; confirmed no open PR preceded #70; verified the new static checker against an isolated local fixture; branch diff remained within root typography, verification wiring, and this ledger
- **Status after:** P0.2B Active / draft review
- **Unresolved risk:** Full repository hygiene, core, lint, and production-build checks remain pending; a production build without external network access has not yet been proven
- **Next allowed action:** Inspect PR #70 checks and review findings, repair only AUD-019 or ledger defects, and do not claim offline-build verification unless it is actually performed

### COR-2026-07-02-011 — Correction to LED-2026-07-02-010

- **Original statement:** The new static checker was verified against an isolated local fixture.
- **Corrected statement:** No independent local-fixture execution was recorded. GitHub Actions `Build & Verify` on implementation head `a0c05e9ef8566c544be528591d6e6adfd955b1c6` successfully ran `npm run test:core`, including `verify:offline-fonts`, followed by lint and the production build.
- **Reason / evidence:** Verification records must distinguish actual GitHub execution from unrecorded local claims.
- **Effect on plan or status:** P0.2B remains Active. The source verifier and ordinary production build have CI evidence, while a production build with external network access disabled remains unverified.

### LED-2026-07-02-012 — Offline font dependency slice merged

- **Milestone / audit IDs:** P0.2B; AUD-019
- **Status before:** PR #70 was active after a controlled drift audit and evidence correction
- **Change:** PR #70 merged with the remote Google font helper removed, system-font stacks installed, and `verify:offline-fonts` included in core verification
- **PR / commit:** #70 / `8df4e0a1da67194e54f55e387f31fee9215501d4`; final head `a3765f8d64d2dbbfc044e17334ed71abdd3d0fe3`
- **Verification performed:** Dependency review, `zcvios-ci`, `zcvios-desktop-shell-ci`, and `zcvios-linux-package-ci` all completed successfully on the final head
- **Status after:** P0.2B Merged / implemented; ordinary production build and static remote-font rejection verified
- **Unresolved risk:** A genuinely network-disabled production build has not been performed, so AUD-019 is not classified Fully Verified
- **Next allowed action:** Begin the separately bounded AUD-017 root CI policy and cost-control slice

### LED-2026-07-02-013 — Root CI policy slice opened

- **Milestone / audit IDs:** P0.2C; AUD-017
- **Status before:** Root CI ran on both push and pull request, installed and built twice, lacked concurrency cancellation and job timeouts, and used movable action tags; dependency review also used movable action tags without a timeout
- **Change:** Created `fix/root-ci-policy-cost-control`, consolidated root verification into one bounded job, retained separate disposable databases, removed duplicate push triggering, pinned root actions, added cancellation/timeouts, added `verify:ci-policy`, documented the policy, and opened draft PR #71
- **PR / branch:** #71 / `fix/root-ci-policy-cost-control`
- **Verification requested:** Revised root workflow must verify its own policy, run one build, execute integration tests against the isolated database, and pass dependency review without changing product behaviour
- **Status after:** P0.2C Active / draft review
- **Unresolved risk:** AUD-018 toolchain and Prisma alignment remains excluded; network-disabled build evidence for AUD-019 remains pending
- **Next allowed action:** Inspect PR #71 checks and review findings; repair only CI-policy, verifier, or ledger defects before review readiness

### LED-2026-07-02-014 — CI policy slice merged

- **Milestone / audit IDs:** P0.2C; AUD-017
- **Status before:** PR #71 remained active after a false-positive review finding was assessed and dismissed using executable CI evidence
- **Change:** PR #71 merged with one bounded root workflow, immutable action pins, least-privilege permissions, timeouts, concurrency cancellation, and documented CI policy
- **PR / commit:** #71 / `d24f22bb29c0fc1441eb984102e122a73794e70b`; final head `2c1a4d0c4020e8b3e47a2097614c2b8b812dedaf`
- **Verification performed:** Dependency review, `zcvios-ci`, `zcvios-desktop-shell-ci`, and `zcvios-linux-package-ci` all completed successfully on the final head; `main` was confirmed identical to the merge commit
- **Status after:** P0.2C Merged / complete; AUD-017 resolved
- **Unresolved risk:** AUD-018 and network-disabled build evidence for AUD-019 remain open
- **Next allowed action:** Begin a bounded AUD-018 toolchain-alignment slice

### LED-2026-07-02-015 — Shared Node and React alignment slice opened

- **Milestone / audit IDs:** P0.2D1; AUD-018
- **Status before:** Root CI used Node 20 while desktop workflows used an unpinned Node 22 major; root and desktop React patch versions differed; no shared toolchain policy or verifier existed
- **Change:** Created `fix/toolchain-version-alignment`, pinned `.nvmrc` and all affected workflows to Node 22.18.0, declared matching Node/npm engine ranges, aligned root and desktop React/react-dom at 19.2.3, added `verify:toolchain-policy`, documented the compatibility boundary, and opened draft PR #72
- **PR / branch:** #72 / `fix/toolchain-version-alignment`
- **Verification requested:** Root core/build/integration checks and unchanged desktop/package checks must pass on Node 22.18.0; the focused verifier must confirm workflow, engine, `.nvmrc`, React, and root-lock metadata alignment
- **Status after:** P0.2D1 Active / draft review
- **Unresolved risk:** Prisma CLI/client/adapter versions remain misaligned; no reviewed desktop lockfile exists; a network-disabled production build remains unverified
- **Next allowed action:** Inspect PR #72 checks and review findings; repair only Node/React policy, documentation, or verifier defects before review readiness

### LED-2026-07-03-016 — Shared Node and React alignment merged

- **Milestone / audit IDs:** P0.2D1; AUD-018
- **Status before:** PR #72 was active with shared Node/React policy and verification
- **Change:** PR #72 merged with Node 22.18.0 and React 19.2.3 aligned across the affected root and desktop boundaries
- **PR / commit:** #72 / `cef434b378d283c7cc44703ff6f5a378e960ee01`; final head `c2dd8fa998d127063cea1f935b94a1c154636e8f`
- **Verification performed:** Dependency review, `zcvios-ci`, `zcvios-desktop-shell-ci`, and `zcvios-linux-package-ci` completed successfully on the final head
- **Status after:** P0.2D1 Merged / complete
- **Unresolved risk:** Prisma CLI/client/adapter alignment, a reviewed desktop lockfile, and network-disabled build proof remain open
- **Next allowed action:** Address those residuals separately without blocking confirmed metric repairs

### LED-2026-07-03-017 — Temporary lockfile workflow exactly reverted

- **Milestone / audit IDs:** Administrative history; AUD-018 unchanged
- **Status before:** PR #73 merged a temporary one-time lockfile-generation workflow without the intended final alignment changes
- **Change:** PR #74 removed exactly the workflow introduced by PR #73
- **PR / commit:** #73 merge `6bf0e91b87bfcf6829653865b46196690f6d1633`; #74 merge `2b0e66016abd606827e383541e17893711fef58b`
- **Verification performed:** PR #74 changed only `.github/workflows/lockfile-generation.yml`; `main` had no net file difference from the post-PR #72 baseline
- **Status after:** Repository content restored; AUD-018 residuals remain open
- **Unresolved risk:** No Prisma/desktop lockfile alignment was delivered by PR #73 or #74
- **Next allowed action:** Do not repeat the temporary-workflow approach; retain the residual as separate bounded work

### LED-2026-07-03-018 — Zero-hour report correction merged

- **Milestone / audit IDs:** P0.3; AUD-001
- **Status before:** Reports divided revenue by a fictitious hour when relevant logged time was zero
- **Change:** PR #75 passed actual zero hours into `calcEhr` and consolidated no-log and maintenance-only fixtures into the deterministic core verifier
- **PR / commit:** #75 / `36b2533aa6ff92c6ec954bd72a241df5b007fc98`; final head `d1d1ffb0addf7eb237d781efde094a8d02789562`
- **Verification performed:** Dependency review and final-head `zcvios-ci` passed, including core checks, Prisma generation, lint, production build, and isolated integration tests
- **Status after:** Report outputs no longer fabricate one hour; AUD-001 remains partially open because the legacy strategy history still used the same fallback and zero-baseline slope was not neutral
- **Unresolved risk:** AUD-002 category-definition conflict remains untouched
- **Next allowed action:** Complete the linked strategy/slope correction without changing focused-work categories

### LED-2026-07-03-019 — Residual zero-baseline metric slice prepared

- **Milestone / audit IDs:** P0.3; AUD-001
- **Status before:** `src/lib/engine.ts` still replaced zero lever hours with one; `rollingSlope([0, 0])` produced `-100` by replacing a zero baseline with one
- **Change:** Prepared `pr76` to preserve actual zero hours in strategy history, keep zero-baseline slopes neutral, extend deterministic fixtures, and add an authenticated two-week no-log revenue test
- **PR / branch:** #76 / `pr76` — draft
- **Verification requested:** Dependency review and one final root `zcvios-ci` run covering core, lint, build, Prisma, and isolated integration tests
- **Status after:** P0.3 Active — final AUD-001 calculation slice prepared but unverified
- **Unresolved risk:** AUD-002 focused-work category definition and AUD-022 projection language remain separate decisions
- **Next allowed action:** Inspect final-head checks and review findings; repair only concrete defects before merge consideration

### LED-2026-07-03-020 — Residual zero-baseline metric slice merged

- **Milestone / audit IDs:** P0.3; AUD-001
- **Status before:** PR #76 was under draft review after the residual strategy/slope correction and ledger-status repairs
- **Change:** PR #76 merged with actual zero strategy hours, neutral zero-baseline slopes, deterministic fixtures, and authenticated two-week no-log verification
- **PR / commit:** #76 / `660fc43d455bc97d6835d76e43dcec6a7263b819`; final head `df4f6f3650f79d92fc05ebe47c929d6da27b82e5`
- **Verification performed:** Dependency review and final-head `zcvios-ci` completed successfully; all review threads were resolved before merge
- **Status after:** AUD-001 Resolved
- **Unresolved risk:** Focused category meaning under AUD-002 and projection language under AUD-022 remain open
- **Next allowed action:** Resolve AUD-002 as one explicit category and naming contract

### LED-2026-07-03-021 — Focused execution category contract prepared

- **Milestone / audit IDs:** P0.3; AUD-002
- **Status before:** Code counted `LEVER` plus `ASSET_BUILD` while the historical v1.2.0 work queue said focused yield used `LEVER` only; internal names still said `leverHours` and `leverEhr`
- **Change:** Prepared draft PR #77 to define focused execution as `LEVER` plus `ASSET_BUILD`, rename internal and weekly-report fields to `focusedHours` and `focusedEhr`, add a dedicated metric contract, supersede the old work-queue statement, and add pure-core plus authenticated browser fixtures
- **PR / branch:** #77 / `pr77` — draft
- **Verification requested:** Dependency review and one final root `zcvios-ci` run covering deterministic contracts, lint, production build, Prisma, and isolated integration tests
- **Status after:** AUD-002 Active / implemented on branch, pending final-head verification and review
- **Unresolved risk:** Explicit missing metric states and AUD-022 projection language remain separate P0.3 work; no desktop report implementation is included
- **Next allowed action:** Inspect the bounded diff, final-head checks, and review findings; repair only concrete focused-contract defects before merge consideration

### LED-2026-07-03-022 — Focused execution category contract merged

- **Milestone / audit IDs:** P0.3; AUD-002
- **Status before:** PR #77 was under review after focused category, historical strategy range, build-boundary, and regression repairs
- **Change:** PR #77 merged with `LEVER` plus `ASSET_BUILD` as focused execution, aligned `focusedHours` and `focusedEhr` contracts, valid historical strategy logs, report/UI/PDF updates, deterministic fixtures, and authenticated route evidence
- **PR / commit:** #77 / `c14db7194fe67818c57a1976d7ad04dd54942700`; final head `4124d49cca19ef0009872132927dcc005ee634a1`
- **Verification performed:** Dependency review and final-head `zcvios-ci` completed successfully before merge
- **Status after:** AUD-002 Resolved; DEC-010 Approved
- **Unresolved risk:** Missing metric availability and AUD-022 projection language remain separate P0.3 work
- **Next allowed action:** Distinguish missing revenue/hours from recorded zero and make insufficient history explicit

### LED-2026-07-03-023 — Explicit metric availability slice prepared

- **Milestone / audit IDs:** P0.3
- **Status before:** Missing revenue, missing hours, and insufficient slope history were represented by calculated zero values, making absent inputs indistinguishable from recorded zero performance
- **Change:** Prepared draft PR #78 to return nullable weekly/monthly metric values with explicit availability statuses, keep recorded zero available, use null chart points for missing focused hours, require two consecutive valid observations for slope, update report screens/PDF, and add pure-core plus authenticated browser fixtures
- **PR / branch:** #78 / `pr78` — draft
- **Verification requested:** Dependency review and one final root `zcvios-ci` run covering deterministic contracts, lint, production build, Prisma, and isolated integration tests
- **Status after:** P0.3 Active / implemented on branch, pending final-head verification and review
- **Unresolved risk:** AUD-022 projection/scenario language remains separate; no date, currency, desktop, export, AI-provider, or packaging work is included
- **Next allowed action:** Review the bounded diff, open draft PR #78, then stop GitHub requests until explicitly asked to check it

### LED-2026-07-03-024 — Explicit metric availability slice merged

- **Milestone / audit IDs:** P0.3
- **Status before:** PR #78 was under review after availability, display-rounding, and shared-status-type repairs
- **Change:** PR #78 merged with nullable metric values, explicit availability statuses, raw-unit monthly EHR calculation, and browser evidence distinguishing missing data from recorded zero
- **PR / commit:** #78 / `4ff03798110cdbfa97ab0e4f69e86e2e118ef30b`; final head `dc7d48b2d17f02190cc1b41de44a32442a54e09e`
- **Verification performed:** Merge state and commit identifiers confirmed from PR metadata; final-head workflow results were not re-polled in this step
- **Status after:** DEC-011 Approved; availability contract merged
- **Unresolved risk:** AUD-022 scenario language remained open
- **Next allowed action:** Replace predictive projection wording with an explicit illustrative scenario contract

### LED-2026-07-03-025 — Non-predictive scenario slice prepared

- **Milestone / audit IDs:** P0.3; AUD-022
- **Status before:** Weekly reports exposed a `projection` field and described calculated values as projected performance; declining slopes could also return reversed low/high bounds
- **Change:** Prepared draft PR #79 to replace projection terminology with `scenarioRange` and `scenarioNotice`, label browser/PDF output as illustrative rather than predictive, order positive and negative bounds, and add deterministic plus authenticated response fixtures
- **PR / branch:** #79 / `fix/scenario-language` — draft
- **Verification requested:** Dependency review and one final root `zcvios-ci` run covering scenario verification, lint, production build, Prisma, and isolated integration tests
- **Status after:** AUD-022 Active / implemented on branch, pending final-head verification and review
- **Unresolved risk:** P0.4 date/time-zone/currency contracts remain separate; no route atomicity, export, desktop, AI-provider, lockfile, or packaging work is included
- **Next allowed action:** Perform one pre-PR scope review, open draft PR #79, then stop all GitHub requests until explicitly asked to inspect it
