# ZCVIOS Progress Ledger Addendum — 2026-07-03

**Status:** Append-only evidence supplement to `PROGRESS_LEDGER.md`  
**Reason:** The repository connector rejected a complete safe replacement of the existing ledger. This addendum preserves the new evidence without rewriting or truncating prior history.

## Current checkpoint supplement

- **Latest merged milestone PR:** #79
- **Active reliability work:** `p0.4a-date-only-contract` — date-only and DST-safe calendar foundation
- **Active critical path:** P0.4A date-only parsing, operator time zone, and calendar arithmetic
- **P0.3 status:** Complete through PR #79
- **AUD-004 status:** Active / partially implemented on branch
- **AUD-022 status:** Resolved by PR #79
- **AUD-020 status:** Currency and locale decision remains open

### LED-2026-07-03-026 — Non-predictive scenario slice merged

- **Milestone / audit IDs:** P0.3; AUD-022
- **Status before:** PR #79 required deterministic-fixture, production-build, and review-regex repairs before merge
- **Change:** PR #79 merged with illustrative scenario naming, ordered sensitivity bounds, explicit non-forecast notice, browser/PDF wording, and deterministic plus authenticated response coverage
- **PR / commit:** #79 — merge confirmed by the operator; exact final merge and head SHAs were not re-polled in this step
- **Verification performed:** The operator confirmed the merge after the final review repair; no post-merge workflow polling was performed
- **Status after:** AUD-022 Resolved; DEC-012 Approved; P0.3 complete
- **Unresolved risk:** P0.4 date/time-zone/currency contracts remain open
- **Next allowed action:** Begin the bounded P0.4A date-only and calendar foundation

### LED-2026-07-03-027 — Accidental empty probe exactly removed

- **Milestone / audit IDs:** Administrative history; product scope unchanged
- **Status before:** An empty `__probe__` file was accidentally committed directly to `main` while attempting to create the P0.4A branch
- **Change:** Removed exactly the empty probe file
- **PR / commit:** create `c426fe998636dec52d9ac3bd3e76728825d59a15`; remove `4576e71b6b99ab040bc3e3d5dee35dcde326e76a`
- **Verification performed:** The removal commit succeeded; the probe introduced no product-code or documentation content
- **Status after:** No net repository content change from the administrative error
- **Unresolved risk:** Two avoidable administrative commits remain in `main` history
- **Next allowed action:** Use the explicit branch-creation action before any future branch write

### LED-2026-07-03-028 — Date-only calendar foundation prepared

- **Milestone / audit IDs:** P0.4A; AUD-004
- **Status before:** Date-only workflows mixed `new Date("YYYY-MM-DD")`, local-midnight mutation, local `getDate` arithmetic, ISO slicing, and fixed millisecond day subtraction
- **Change:** Prepared `p0.4a-date-only-contract` with strict date-only parsing, canonical UTC-midnight storage encoding, configured operator-time-zone “today,” UTC calendar arithmetic, Monday week boundaries, DST/offset fixtures, and aligned log, revenue, pause, mission, report, and strategy paths
- **PR / branch:** `p0.4a-date-only-contract` — draft PR pending creation
- **Verification requested:** Dependency review and one root `zcvios-ci` run covering the date-only verifier, deterministic/application fixtures, lint, production build, Prisma, and isolated integration tests
- **Status after:** AUD-004 Active / partially implemented on branch; no verification claim yet
- **Unresolved risk:** Response transport normalization, per-profile time-zone persistence, historical non-canonical record evidence, and AUD-020 currency/locale remain separate P0.4 work
- **Next allowed action:** Perform one pre-PR scope review, open the draft PR, then stop all GitHub requests until explicitly instructed
