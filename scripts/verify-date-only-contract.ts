import assert from "node:assert/strict";
import {
  addCalendarDays,
  addCalendarYears,
  calendarDayDifference,
  canonicalDateOnly,
  type DateOnlyString,
  dateOnlyInTimeZone,
  daysBetweenDateOnly,
  endOfWeekMonday,
  formatDateOnly,
  parseDateOnly,
  startOfWeekMonday,
} from "../src/core/date-only";
import { getOperatorTimeZone, todayDate } from "../src/lib/time";

const canonical = parseDateOnly("2026-07-03");
assert.equal(canonical.toISOString(), "2026-07-03T00:00:00.000Z");
assert.equal(formatDateOnly(canonical), "2026-07-03");
assert.equal(
  canonicalDateOnly(new Date("2026-07-03T23:59:59.999Z")).toISOString(),
  "2026-07-03T00:00:00.000Z",
);

assert.throws(() => parseDateOnly("2026-02-30"), RangeError);
assert.throws(() => parseDateOnly("2026-7-3"), RangeError);

const boundaryInstant = new Date("2026-07-03T23:30:00.000Z");
assert.equal(dateOnlyInTimeZone(boundaryInstant, "Pacific/Auckland"), "2026-07-04");
assert.equal(dateOnlyInTimeZone(boundaryInstant, "Pacific/Honolulu"), "2026-07-03");
assert.equal(formatDateOnly(todayDate(boundaryInstant, "Pacific/Auckland")), "2026-07-04");
assert.equal(formatDateOnly(todayDate(boundaryInstant, "Pacific/Honolulu")), "2026-07-03");

assert.equal(
  dateOnlyInTimeZone(new Date("2026-03-08T06:30:00.000Z"), "America/New_York"),
  "2026-03-08",
);
assert.equal(
  dateOnlyInTimeZone(new Date("2026-03-08T07:30:00.000Z"), "America/New_York"),
  "2026-03-08",
);
assert.equal(
  dateOnlyInTimeZone(new Date("2026-04-04T13:30:00.000Z"), "Pacific/Auckland"),
  "2026-04-05",
);
assert.equal(
  dateOnlyInTimeZone(new Date("2026-04-04T14:30:00.000Z"), "Pacific/Auckland"),
  "2026-04-05",
);

assert.equal(
  formatDateOnly(startOfWeekMonday(parseDateOnly("2026-07-05"))),
  "2026-06-29",
);
assert.equal(
  formatDateOnly(startOfWeekMonday(parseDateOnly("2026-06-29"))),
  "2026-06-29",
);

const weekEnd = endOfWeekMonday(parseDateOnly("2026-06-29"));
assert.equal(formatDateOnly(weekEnd), "2026-07-05");
assert.equal(weekEnd.getUTCHours(), 23);
assert.equal(weekEnd.getUTCMinutes(), 59);
assert.equal(weekEnd.getUTCSeconds(), 59);
assert.equal(weekEnd.getUTCMilliseconds(), 999);

const beforeDst = parseDateOnly("2026-03-07");
const afterDst = addCalendarDays(beforeDst, 2);
assert.equal(formatDateOnly(afterDst), "2026-03-09");
assert.equal(calendarDayDifference(afterDst, beforeDst), 2);
assert.equal(calendarDayDifference(beforeDst, afterDst), -2);
assert.equal(daysBetweenDateOnly(beforeDst, afterDst), 2);

assert.equal(
  formatDateOnly(addCalendarYears(parseDateOnly("2024-02-29"), 1)),
  "2025-02-28",
);

const formattedDateOnly: DateOnlyString =
  formatDateOnly(parseDateOnly("2026-07-03"));
const zonedDateOnly: DateOnlyString = dateOnlyInTimeZone(
  new Date("2026-07-03T23:30:00.000Z"),
  "Pacific/Auckland",
);
void formattedDateOnly;
void zonedDateOnly;

// @ts-expect-error Raw strings are not validated DateOnlyString values.
const uncheckedDateOnly: DateOnlyString = "2026-07-03";
void uncheckedDateOnly;

const originalOperatorTimeZone = process.env.ZCVIOS_OPERATOR_TIME_ZONE;
try {
  process.env.ZCVIOS_OPERATOR_TIME_ZONE = "Pacific/Auckland";
  assert.equal(getOperatorTimeZone(), "Pacific/Auckland");

  process.env.ZCVIOS_OPERATOR_TIME_ZONE = "Pacific/Honolulu";
  assert.equal(getOperatorTimeZone(), "Pacific/Honolulu");

  process.env.ZCVIOS_OPERATOR_TIME_ZONE = "Invalid/Zone";
  assert.throws(() => getOperatorTimeZone(), RangeError);
} finally {
  if (originalOperatorTimeZone === undefined) {
    delete process.env.ZCVIOS_OPERATOR_TIME_ZONE;
  } else {
    process.env.ZCVIOS_OPERATOR_TIME_ZONE = originalOperatorTimeZone;
  }
}

console.log("PASS: date-only contract verified.");
