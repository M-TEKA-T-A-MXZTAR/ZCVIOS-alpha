import assert from "node:assert/strict";
import { illustrativeScenarioRange } from "../src/core/progress";
import {
  calculateWeeklyReport,
  ILLUSTRATIVE_SCENARIO_NOTICE,
} from "../src/core/reports";

const firstWeek = new Date(2026, 5, 1);
const secondWeek = new Date(2026, 5, 8);

assert.deepEqual(illustrativeScenarioRange(100, 10), {
  low: 104.5,
  high: 107.5,
});

assert.deepEqual(illustrativeScenarioRange(100, -50), {
  low: 62.5,
  high: 77.5,
});

const report = calculateWeeklyReport({
  weekStart: secondWeek,
  revenues: [
    { weekStart: firstWeek, revenueCents: 6000 },
    { weekStart: secondWeek, revenueCents: 12000 },
  ],
  logs: [
    { date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 },
    { date: new Date(2026, 5, 9), category: "LEVER", minutes: 60 },
  ],
  strategy: null,
  fullLoggingEnabled: false,
});

assert.equal(report.slope, 100);
assert.deepEqual(report.scenarioRange, {
  low: 210,
  high: 300,
});
assert.equal(report.scenarioNotice, ILLUSTRATIVE_SCENARIO_NOTICE);
assert.match(report.scenarioNotice, /not a forecast/i);
assert.match(report.scenarioNotice, /not an? .*guarantee|not a .*guarantee|guarantee/i);
assert.equal("projection" in report, false);

console.log("PASS: illustrative scenario contract verified.");
