# ZCVIOS Date-Only and Calendar Contract

**Status:** Active through P0.4B  
**Established:** 2026-07-03  
**Audit finding:** AUD-004

## Purpose

ZCVIOS records business calendar dates such as work-log dates, weekly revenue boundaries, mission dates, and pause windows. These values are dates, not instants.

This contract prevents a `YYYY-MM-DD` value from changing meaning because a browser, server, CI runner, desktop runtime, or user profile uses a different UTC offset or observes daylight saving time.

## Authoritative date-only representation

The authoritative input and transport output are:

```text
YYYY-MM-DD
```

Requirements:

- exactly four year digits, two month digits, and two day digits
- Gregorian calendar validation
- invalid dates such as `2026-02-30` are rejected
- parsing is performed from numeric components, never with `new Date("YYYY-MM-DD")`
- browser code must not reinterpret a date-only string as an instant

Representation distinction:

- **date-only value**: `YYYY-MM-DD`, rendered by validated component formatting without constructing a JavaScript instant
- **timestamp value**: full ISO-8601 instant (for example `createdAt`, `updatedAt`, `generatedAt`, `exportedAt`), which may be formatted with JavaScript `Date`

## Persistence representation

Existing Prisma `DateTime` columns remain unchanged.

A date-only value is persisted as canonical UTC midnight:

```text
YYYY-MM-DDT00:00:00.000Z
```

UTC midnight is a storage encoding only. It does not convert the user's calendar date into another zone.

Internal application and repository layers may continue using canonical `Date` objects. At JSON and export boundaries, date-only fields are formatted as `YYYY-MM-DD`.

The intended boundary is:

```text
database canonical Date
→ application/domain canonical Date
→ transport YYYY-MM-DD string
```

## Profile time zone

Each active profile resolves an IANA time-zone identifier such as:

```text
Pacific/Auckland
Europe/London
America/New_York
```

Browser detection is a setup suggestion. The stored profile calendar remains authoritative until the user changes it.

Fixed offsets are not substitutes for IANA identifiers because daylight-saving rules can change during the year.

Existing profiles without a saved calendar record use the neutral migration value `UTC`.

## Calendar arithmetic

Calendar operations use UTC date components on canonical date-only values:

- Monday week starts use `getUTCDay`
- day addition uses `setUTCDate`
- year addition clamps leap-day values to the last valid day of the target month
- inactivity duration uses canonical calendar-day differences
- week-end queries use Sunday at `23:59:59.999Z`

Fixed millisecond subtraction is not used to represent business calendar days.

## Transport contract

The shared date-only transport serializer recursively normalizes named business-calendar fields, including:

- `date`
- `weekStart`
- `weekWindowEnd`
- `pauseUntil`
- `startDate`
- `endDate`
- `lastPauseEnd`
- `lastLeverLogDate`
- `historyStart`
- `weekEnd`

Null values remain null.

Genuine timestamps such as `createdAt`, `updatedAt`, and `exportedAt` remain full ISO-8601 timestamps.

The transport contract is applied to:

- work-log responses
- weekly revenue responses
- mission responses
- pause responses
- weekly, weekly-review, and monthly report responses
- authenticated data export

## Historical-record safeguard

`isCanonicalDateOnlyStorage(date)` detects whether a stored date-only value is encoded at UTC midnight.

`normalizeStoredDateOnly(date)` computes the canonical UTC-midnight representation while preserving the stored UTC calendar components.

The command:

```bash
npm run audit:date-only-storage
```

is read-only. It reports:

- model and field
- record ID
- original timestamp
- proposed canonical timestamp
- date-only value
- total non-canonical count

It does not update production or development records.

Any future automatic repair requires a separate bounded milestone with backup, dry-run, transaction, and explicit operator approval.

## Verification

`scripts/verify-date-only-contract.ts` proves parsing, timezone, DST, week-boundary, branded-string, and calendar-arithmetic behaviour.

`scripts/verify-date-only-transport.ts` proves:

- date-only response formatting
- null preservation
- timestamp preservation
- nested response normalization
- canonical storage detection
- canonical normalization

Timezone conversion and DST behaviour across Auckland, London, Honolulu, and New York are verified in `scripts/verify-date-only-contract.ts`.

Application-service fixtures continue to use explicit date-only parsing and UTC assertions.

## Explicit exclusions

P0.4B does not include:

- currency code or minor-unit contracts
- currency conversion or exchange rates
- tax handling
- automatic historical database repair
- Prisma date-column conversion to text
- route atomicity or typed-error work
- pause past-date validation under AUD-005
- desktop installation or packaging changes
- cloud synchronization

AUD-004 is substantially closed for active parsing, arithmetic, profile timezone, response transport, export, and read-only historical detection. Automatic repair of any discovered non-canonical historical records remains separately controlled.
