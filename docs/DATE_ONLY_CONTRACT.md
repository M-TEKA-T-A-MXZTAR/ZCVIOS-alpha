# ZCVIOS Date-Only and Calendar Contract

**Status:** Active P0.4A foundation  
**Established:** 2026-07-03  
**Audit finding:** AUD-004

## Purpose

ZCVIOS records business calendar dates such as work-log dates, weekly revenue boundaries, mission dates, and pause windows. These values are dates, not instants.

This contract prevents a `YYYY-MM-DD` value from changing meaning because a browser, server, CI runner, or future desktop runtime uses a different UTC offset or observes daylight saving time.

## Authoritative date-only representation

The authoritative transport input is:

```text
YYYY-MM-DD
```

Requirements:

- exactly four year digits, two month digits, and two day digits
- Gregorian calendar validation
- invalid dates such as `2026-02-30` are rejected
- parsing is performed from numeric components, never with `new Date("YYYY-MM-DD")`

## Persistence representation

Existing Prisma `DateTime` columns remain unchanged in P0.4A.

A date-only value is persisted as canonical UTC midnight:

```text
YYYY-MM-DDT00:00:00.000Z
```

UTC midnight is a storage encoding only. It does not convert the operator's calendar date into another zone.

No schema migration or existing-record rewrite is included in this slice. Existing records already stored at canonical midnight remain compatible. Record migration evidence for non-canonical historical data remains a later P0.4 acceptance item.

## Operator time zone

The current alpha derives “today” in one configured IANA time zone:

```text
ZCVIOS_OPERATOR_TIME_ZONE
```

The default is:

```text
Pacific/Auckland
```

This matches the current primary operator environment. Invalid IANA identifiers fail explicitly rather than silently falling back.

A future multi-profile time-zone field is not introduced by this slice. Until that profile-level decision is made, the configured runtime zone is authoritative for generated dates such as today's mission, the current reporting week, and preset pause periods.

## Calendar arithmetic

Calendar operations use UTC date components on canonical date-only values:

- Monday week starts use `getUTCDay`
- day addition uses `setUTCDate`
- year addition clamps leap-day values to the last valid day of the target month
- inactivity duration uses canonical calendar-day differences
- week-end queries use Sunday at `23:59:59.999Z`

Fixed millisecond subtraction is not used to represent business calendar days.

## Applied boundaries in P0.4A

The contract is applied to:

- work-log input parsing and future-date comparison
- weekly revenue input parsing and Monday normalization
- preset and custom pause dates
- daily mission generation and inactivity calculation
- weekly report history windows
- weekly strategy history windows
- weekly report calculations

## Verification

`scripts/verify-date-only-contract.ts` proves:

- strict parsing and invalid-date rejection
- canonical UTC-midnight storage encoding
- positive and negative UTC-offset behaviour
- New York DST spring transition stability
- Auckland DST autumn transition stability
- Monday week boundaries
- inclusive Sunday week-end boundaries
- signed and absolute calendar-day differences
- leap-day year adjustment

Application-service fixtures also use explicit date-only parsing and UTC assertions so their result does not depend on the machine time zone.

## Explicit exclusions

P0.4A does not include:

- response-field normalization from ISO timestamps to date-only strings
- browser display-locale changes
- per-user time-zone persistence or UI
- currency code or minor-unit contracts
- currency conversion or exchange rates
- tax handling
- route atomicity or typed-error work
- pause past-date validation under AUD-005
- Prisma schema changes or record rewrites
- desktop implementation

AUD-004 therefore remains active until response transport and historical-record/default behaviour are also proven.
