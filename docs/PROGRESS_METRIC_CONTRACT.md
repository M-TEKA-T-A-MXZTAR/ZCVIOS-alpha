# ZCVIOS Progress Metric Contract

**Status:** Active P0.3 domain contract  
**Established:** 2026-07-03  
**Authority:** Refines the deterministic metric boundary required by `MASTER_BUILD_PLAN.md` P0.3

## Purpose

This document defines which work-log categories contribute to ZCVIOS focused execution yield and total execution yield, how report metrics distinguish recorded zero values from missing inputs, and how illustrative scenarios must avoid predictive claims.

It resolves AUD-002, which recorded a contradiction between the implemented category calculation and the older v1.2.0 work queue. It also defines the non-predictive scenario language required to resolve AUD-022.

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

## Report value contract

- `focusedHours` is the duration used for focused execution yield.
- `focusedEhr` is recorded revenue divided by focused execution hours.
- `totalHours` includes every logged category.
- `totalEhr` or monthly average session yield uses total hours.
- Historical weekly and monthly EHR trend points use focused execution hours.
- A recorded revenue amount of zero is an available value and produces an available EHR value of zero when the required hours exist.
- Missing revenue or missing required hours produces a `null` metric value, not a fabricated zero.
- Trend points with missing focused hours use `null`, so charts do not display missing observations as zero performance.

The former names `leverHours` and `leverEhr` are superseded because they did not clearly communicate that focused asset-building work is included.

## Availability statuses

Weekly and monthly report responses pair nullable values with explicit status fields.

| Field | Status values | Meaning |
|---|---|---|
| Revenue and aggregate values | `available`, `missing` | Distinguishes a recorded value, including zero, from no record |
| EHR values | `available`, `missing_revenue`, `missing_hours` | Identifies which required input is absent |
| Slope values | `available`, `insufficient_history` | Requires at least two consecutive valid EHR observations ending at the latest point |

When the current focused EHR is unavailable:

- stage is `null`
- target range is `null`
- momentum is `null`
- scenario range is `null`

When slope history is insufficient, slope and dependent momentum/scenario values remain `null` rather than appearing as a calculated zero.

## Illustrative scenario contract

The former projection wording is superseded.

The weekly report may show an **illustrative scenario range** only when both the current focused EHR and a valid recent slope are available.

The calculation:

1. takes the recent EHR slope
2. reduces it to 60% of its recorded magnitude
3. applies 75% and 125% sensitivity bounds to that reduced slope
4. sorts the two calculated values so `low` is never greater than `high`

This is a sensitivity illustration, not a forecast. It must never be described as:

- predicted income
- expected earnings
- guaranteed revenue
- likely future performance
- a financial forecast

The response contract uses:

- `scenarioRange`
- `scenarioNotice`

It does not expose a `projection` field.

The mandatory notice is:

> Illustrative only. This range is not a forecast, income prediction, or guarantee.

The browser UI and weekly-review PDF must display the notice whenever the scenario section is shown.

## User-facing presentation

- Missing revenue displays **No revenue recorded**.
- Missing focused hours displays **No focused hours logged**.
- Missing total hours displays **No hours logged**.
- An unavailable slope displays **Insufficient history**.
- A recorded zero remains visibly zero and is not relabelled as missing.
- Scenario output is labelled **Illustrative scenario**, never **Projection**.

## Compatibility and data effect

This decision changes calculation and response-field semantics only:

- no Prisma schema change
- no migration
- no stored work-log category change
- no rewriting of existing records
- no desktop implementation change

The browser weekly-report response uses `focusedEhr`, `scenarioRange`, and `scenarioNotice`. The former `leverEhr` and `projection` fields are superseded during the alpha contract correction.

## Explicit exclusions

This contract does not decide:

- whether incomplete sessions should count differently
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
7. Missing revenue is distinct from recorded zero revenue.
8. Missing hours do not appear as zero EHR.
9. First-week and sparse histories report insufficient slope history.
10. Negative slopes remain valid available values.
11. Positive and negative scenario ranges always return ordered bounds.
12. Weekly report JSON exposes `scenarioRange` and `scenarioNotice`, not `projection`.
13. The scenario notice explicitly states that the range is not a forecast or guarantee.
