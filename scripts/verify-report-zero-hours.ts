import assert from "node:assert/strict";
import type { DatedWorkLogRecord, WeeklyRevenueRecord } from "../src/core/domain";
import { calculateMonthlyReport, calculateWeeklyReport } from "../src/core/reports";

const weekStart = new Date(2026, 5, 1);
const revenue: WeeklyRevenueRecord = {
  weekStart,
  revenueCents: 12000,
  trafficSessions: null,
  leadsGenerated: null,
  closedSales: null,
  churnedCustomers: null,
  grossMarginPct: null,
};

const noLogWeekly = calculateWeeklyReport({
  weekStart,
  revenues: [revenue],
  logs: [],
  strategy: null,
  fullLoggingEnabled: true,
});

assert.equal(noLogWeekly.leverEhr, 0, "No lever hours must produce zero lever EHR.");
assert.equal(noLogWeekly.totalEhr, 0, "No logged hours must produce zero total EHR.");
assert.deepEqual(noLogWeekly.chartData, [
  { week: "W1", revenue: 120, ehr: 0 },
]);

const maintenanceOnlyLogs: DatedWorkLogRecord[] = [
  {
    date: new Date(2026, 5, 2),
    category: "MAINTENANCE",
    minutes: 60,
  },
];

const maintenanceOnlyWeekly = calculateWeeklyReport({
  weekStart,
  revenues: [revenue],
  logs: maintenanceOnlyLogs,
  strategy: null,
  fullLoggingEnabled: true,
});

assert.equal(
  maintenanceOnlyWeekly.leverEhr,
  0,
  "Non-lever work must not be converted into a fictitious lever hour.",
);
assert.equal(
  maintenanceOnlyWeekly.totalEhr,
  120,
  "Real total hours must still calculate total EHR normally.",
);
assert.deepEqual(maintenanceOnlyWeekly.chartData, [
  { week: "W1", revenue: 120, ehr: 0 },
]);

const noLogMonthly = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: [revenue],
  logs: [],
});

assert.equal(noLogMonthly.totalHours, 0);
assert.equal(noLogMonthly.averageEhr, 0);
assert.deepEqual(noLogMonthly.trend, [
  { period: "W1", revenue: 120, ehr: 0 },
]);

const maintenanceOnlyMonthly = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: [revenue],
  logs: maintenanceOnlyLogs,
});

assert.equal(maintenanceOnlyMonthly.totalHours, 1);
assert.equal(maintenanceOnlyMonthly.averageEhr, 120);
assert.deepEqual(maintenanceOnlyMonthly.trend, [
  { period: "W1", revenue: 120, ehr: 0 },
]);

console.log("PASS: reports preserve zero EHR when no relevant hours are logged.");
