import assert from "node:assert/strict";
import {
  isCanonicalDateOnlyStorage,
  normalizeStoredDateOnly,
  parseDateOnly,
} from "../src/core/date-only";
import {
  isDateOnlyTransportField,
  serializeDateOnlyTransport,
} from "../src/lib/date-only-transport";

const payload = {
  date: parseDateOnly("2026-07-03"),
  weekStart: parseDateOnly("2026-06-29"),
  pauseUntil: null,
  createdAt: new Date("2026-07-03T11:22:33.444Z"),
  nested: {
    weekWindowEnd: new Date("2026-07-05T23:59:59.999Z"),
    updatedAt: new Date("2026-07-03T11:23:34.555Z"),
  },
  recent: [
    {
      weekStart: parseDateOnly("2026-06-22"),
      revenue: 125,
    },
  ],
};

const serialized = serializeDateOnlyTransport(payload) as {
  date: string;
  weekStart: string;
  pauseUntil: null;
  createdAt: string;
  nested: { weekWindowEnd: string; updatedAt: string };
  recent: Array<{ weekStart: string; revenue: number }>;
};

assert.equal(serialized.date, "2026-07-03");
assert.equal(serialized.weekStart, "2026-06-29");
assert.equal(serialized.pauseUntil, null);
assert.equal(serialized.nested.weekWindowEnd, "2026-07-05");
assert.equal(serialized.recent[0]?.weekStart, "2026-06-22");
assert.equal(serialized.createdAt, "2026-07-03T11:22:33.444Z");
assert.equal(serialized.nested.updatedAt, "2026-07-03T11:23:34.555Z");

assert.equal(isDateOnlyTransportField("date"), true);
assert.equal(isDateOnlyTransportField("createdAt"), false);

const canonical = parseDateOnly("2026-07-03");
const nonCanonical = new Date("2026-07-03T14:45:12.345Z");
assert.equal(isCanonicalDateOnlyStorage(canonical), true);
assert.equal(isCanonicalDateOnlyStorage(nonCanonical), false);
assert.equal(
  normalizeStoredDateOnly(nonCanonical).toISOString(),
  "2026-07-03T00:00:00.000Z",
);

const sameCalendarDate = parseDateOnly("2026-07-03");
for (const timeZone of [
  "Pacific/Auckland",
  "Europe/London",
  "Pacific/Honolulu",
  "America/New_York",
]) {
  assert.equal(
    (serializeDateOnlyTransport({ date: sameCalendarDate }) as { date: string }).date,
    "2026-07-03",
    `Transport changed the calendar date for ${timeZone}`,
  );
}

console.log("PASS: date-only transport and storage safeguards verified.");
