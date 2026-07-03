# ZCVIOS Progress Metric Contract

**Status:** Active P0.3 domain contract  
**Established:** 2026-07-03  
**Authority:** Refines the deterministic metric boundary required by `MASTER_BUILD_PLAN.md` P0.3

## Purpose

This document defines which work-log categories contribute to ZCVIOS focused execution yield and total execution yield.

It resolves AUD-002, which recorded a contradiction between the implemented category calculation and the older v1.2.0 work queue.

## Authoritative category meanings

| Category | Focused execution hours | Total execution hours | Meaning |
|---|---:|---:|---|
| `LEVER` | Yes | Yes | Direct work on the currently constrained business lever |
| `ASSET_BUILD` | Yes | Yes | Focused production of a reusable or sellable business asset |
| `MAINTENANCE` | No | Yes | Necessary upkeep that does not directly execute the focused lever |
| `DRIFT` | No | Yes | Logged time outside the intended focused execution path |

Focused execution is therefore:

```text
LEVER minutes + ASSET_BUILD minutes
```

Total execution is:

```text
all logged minutes
```

Drift ratio is:

```text
DRIFT minutes / all logged minutes
```

## Rationale

`AssetBuild` is a selectable weekly lever and `ASSET_BUILD` is accepted while default focused-only logging is enabled. Excluding `ASSET_BUILD` would make the system report zero focused execution while an operator is carrying out an AssetBuild mission.

Asset production is also central to the product promise: ZCVIOS helps an operator turn focused work into useful, reusable, or sellable outputs. It must not be classified as maintenance or drift.

## Report contract

- `focusedHours` is the duration used for focused execution yield.
- `focusedEhr` is revenue divided by focused execution hours.
- `totalHours` includes every logged category.
- `totalEhr` or monthly average session yield uses total hours.
- Historical weekly and monthly EHR trend points use focused execution hours.
- Zero focused hours produce a zero metric under the current P0.3 calculation behaviour; explicit missing/availability states remain a separate P0.3 follow-up.

The former names `leverHours` and `leverEhr` are superseded because they did not clearly communicate that focused asset-building work is included.

## Compatibility and data effect

This decision changes calculation and response-field terminology only:

- no Prisma schema change
- no migration
- no stored work-log category change
- no rewriting of existing records
- no desktop implementation change

The browser weekly-report response uses `focusedEhr`; the former `leverEhr` response field is removed during the alpha contract correction.

## Explicit exclusions

This contract does not decide:

- whether incomplete sessions should count differently
- explicit missing-revenue or missing-hours availability states
- projection/scenario wording under AUD-022
- date, time-zone, or currency contracts
- the canonical six-versus-eight lever decision under AUD-010
- desktop report implementation

## Verification requirements

The deterministic and authenticated browser fixtures must prove:

1. `LEVER` contributes to focused hours.
2. `ASSET_BUILD` contributes to focused hours.
3. `MAINTENANCE` does not contribute to focused hours but does contribute to total hours.
4. `DRIFT` does not contribute to focused hours and contributes to total hours and drift ratio.
5. Weekly report JSON exposes `focusedEhr`, not `leverEhr`.
6. Strategy history, weekly charts, and monthly trends use the same focused-hours definition.
