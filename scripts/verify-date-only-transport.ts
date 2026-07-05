import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isCanonicalDateOnlyStorage,
  normalizeStoredDateOnly,
  parseDateOnly,
} from "../src/core/date-only";
import { displayDateOnly } from "../src/lib/date-only-display";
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
assert.equal(
  (serializeDateOnlyTransport({ date: sameCalendarDate }) as { date: string }).date,
  "2026-07-03",
);

assert.equal(displayDateOnly("2026-07-03"), "03/07/2026");
assert.equal(displayDateOnly("2024-02-29"), "29/02/2024");
assert.equal(displayDateOnly("2026-12-31"), "31/12/2026");
assert.equal(displayDateOnly("2027-01-01"), "01/01/2027");
assert.throws(() => displayDateOnly("2026-7-03"), /Invalid date-only value/);
assert.throws(() => displayDateOnly("2026-02-30"), /Invalid date-only value/);

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, "..");
const readSource = (relativePath: string) =>
  readFileSync(path.join(repositoryRoot, relativePath), "utf8");

assert.ok(
  !/new Date\(log\.date\)/.test(readSource("src/app/(app)/logs/page.tsx")),
  "logs page must not parse date-only log.date with Date",
);
assert.ok(
  !/new Date\(item\.weekStart\)/.test(readSource("src/app/(app)/revenue/page.tsx")),
  "revenue page must not parse date-only weekStart with Date",
);
assert.ok(
  !/new Date\(data\.pauseUntil\)/.test(readSource("src/app/(app)/dashboard/page.tsx")),
  "dashboard must not parse date-only pauseUntil with Date",
);
const weeklyReportPage = readSource("src/app/(app)/reports/weekly/page.tsx");
assert.ok(
  !/new Date\(mission\.date\)/.test(weeklyReportPage),
  "weekly review PDF must not parse mission date-only values with Date",
);
assert.ok(
  !/new Date\(item\.weekStart\)/.test(weeklyReportPage),
  "weekly review page must not parse weekStart date-only values with Date",
);
assert.ok(
  /new Date\(item\.updatedAt\)\.toLocaleDateString\(\)/.test(weeklyReportPage),
  "timestamp rendering for updatedAt should remain Date-based",
);
const dateOnlyContractVerification = readSource("scripts/verify-date-only-contract.ts");
for (const timeZone of [
  "Pacific/Auckland",
  "Europe/London",
  "Pacific/Honolulu",
  "America/New_York",
]) {
  assert.ok(
    dateOnlyContractVerification.includes(timeZone),
    `verify-date-only-contract.ts should retain timezone coverage for ${timeZone}`,
  );
}

// Timezone conversion coverage belongs to verify-date-only-contract.ts.
// Transport serialization here is deterministic and host-timezone independent
// because date-only values are formatted from canonical UTC calendar components.

console.log("PASS: date-only transport and storage safeguards verified.");
