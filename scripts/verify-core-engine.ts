import assert from "node:assert/strict";
import type {
  DatedWorkLogRecord,
  StrategyInput,
  WeeklyRevenueRecord,
  WorkLogRecord,
} from "../src/core/domain";
import {
  DETERMINISTIC_MISSIONS,
  decideMissionAction,
  RESET_MISSION,
  selectGeneratedMission,
  toMissionPayload,
} from "../src/core/missions";
import {
  calcEhr,
  defaultLeverByHeuristic,
  FOCUSED_WORK_CATEGORIES,
  momentumStatus,
  illustrativeScenarioRange,
  rollingSlope,
  stageFromEhr,
  stageTarget,
  toHours,
  weeklyHours,
} from "../src/core/progress";
import { calculateMonthlyReport, calculateWeeklyReport } from "../src/core/reports";
import { selectWeeklyLeverDeterministically } from "../src/core/strategy";

const baseStrategyInput = (overrides: Partial<StrategyInput> = {}): StrategyInput => ({
  businessType: "digital",
  weeklyRevenue: 1000,
  slope: 4,
  executionConsistency: 0.8,
  driftRatio: 0.05,
  weeksOnLever: 1,
  previousLever: null,
  trafficSessions: 100,
  leadsGenerated: 10,
  closedSales: 4,
  churnedCustomers: 0,
  grossMarginPct: 60,
  ...overrides,
});

assert.equal(toHours(90), 1.5);
assert.equal(calcEhr(30000, 2), 150);
assert.equal(calcEhr(30000, 0), 0);
assert.equal(rollingSlope([100, 110, 120]), 10);
assert.equal(rollingSlope([100]), 0);
assert.equal(rollingSlope([0, 0]), 0);
assert.equal(rollingSlope([0, 100]), 0);

assert.equal(stageFromEhr(20), "Survival");
assert.equal(stageFromEhr(35), "Stability");
assert.equal(stageFromEhr(80), "Independence");
assert.equal(stageFromEhr(160), "Freedom");
assert.deepEqual(stageTarget("Stability"), {
  min: 3,
  max: 6,
  guidance: "Reduce waste and improve conversion consistency.",
});
assert.equal(momentumStatus(2, { min: 3, max: 6 }), "below required slope");
assert.equal(momentumStatus(4, { min: 3, max: 6 }), "within target");
assert.equal(momentumStatus(7, { min: 3, max: 6 }), "above target");
assert.deepEqual(illustrativeScenarioRange(100, 10), { low: 104.5, high: 107.5 });

assert.deepEqual(FOCUSED_WORK_CATEGORIES, ["LEVER", "ASSET_BUILD"]);

const logs: WorkLogRecord[] = [
  { category: "LEVER", minutes: 60 },
  { category: "ASSET_BUILD", minutes: 30 },
  { category: "MAINTENANCE", minutes: 30 },
  { category: "DRIFT", minutes: 60 },
];
assert.deepEqual(weeklyHours(logs), {
  focusedHours: 1.5,
  totalHours: 3,
  driftRatio: 0.333,
});
assert.deepEqual(weeklyHours([{ category: "ASSET_BUILD", minutes: 60 }]), {
  focusedHours: 1,
  totalHours: 1,
  driftRatio: 0,
});
assert.deepEqual(weeklyHours([{ category: "MAINTENANCE", minutes: 60 }]), {
  focusedHours: 0,
  totalHours: 1,
  driftRatio: 0,
});

assert.equal(
  defaultLeverByHeuristic(
    { revenueCents: 10000 },
    [{ category: "ASSET_BUILD", minutes: 60 }],
    null,
  ),
  "Distribution",
);
assert.equal(
  defaultLeverByHeuristic(
    { revenueCents: 100000 },
    [
      { category: "DRIFT", minutes: 40 },
      { category: "MAINTENANCE", minutes: 60 },
    ],
    null,
  ),
  "Automation",
);
assert.equal(defaultLeverByHeuristic(null, [], "Distribution"), "Conversion");
assert.equal(defaultLeverByHeuristic(null, [], "Conversion"), "Pricing");
assert.equal(defaultLeverByHeuristic(null, [], null), "Distribution");

assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ weeklyRevenue: 100, leadsGenerated: 2 }),
  ).selectedLever,
  "Distribution",
);
assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ trafficSessions: 100, leadsGenerated: 10, closedSales: 1 }),
  ).selectedLever,
  "Conversion",
);
assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ grossMarginPct: 20 }),
  ).selectedLever,
  "Pricing",
);
assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ trafficSessions: 20, leadsGenerated: 2, grossMarginPct: null }),
  ).selectedLever,
  "Traffic",
);
assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ churnedCustomers: 2, grossMarginPct: null }),
  ).selectedLever,
  "Retention",
);
assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ driftRatio: 0.3, grossMarginPct: null }),
  ).selectedLever,
  "Automation",
);
assert.equal(
  selectWeeklyLeverDeterministically(
    baseStrategyInput({ previousLever: "Distribution", grossMarginPct: null }),
  ).selectedLever,
  "Conversion",
);

const statuses = selectWeeklyLeverDeterministically(
  baseStrategyInput({ slope: -1, executionConsistency: 0.2, driftRatio: 0.3 }),
);
assert.equal(statuses.growthStatus, "below_target");
assert.equal(statuses.executionStatus, "low");
assert.equal(statuses.driftStatus, "high");
assert.equal(statuses.leverChangeRecommended, true);
assert.equal(statuses.allocationAdjustment, "tighten_focus");

assert.equal(
  decideMissionAction({
    forceRegenerate: false,
    hasExistingMission: true,
    hasEndedPauseToday: false,
    daysInactive: 0,
  }),
  "existing",
);
assert.equal(
  decideMissionAction({
    forceRegenerate: true,
    hasExistingMission: true,
    hasEndedPauseToday: false,
    daysInactive: 0,
  }),
  "generate",
);
assert.equal(
  decideMissionAction({
    forceRegenerate: false,
    hasExistingMission: false,
    hasEndedPauseToday: true,
    daysInactive: 0,
  }),
  "reset",
);
assert.equal(
  decideMissionAction({
    forceRegenerate: false,
    hasExistingMission: false,
    hasEndedPauseToday: false,
    daysInactive: 7,
  }),
  "reset",
);
assert.equal(RESET_MISSION.source, "RESET");
assert.equal(DETERMINISTIC_MISSIONS.Distribution.recommendedMinutes, 60);

const emptyMissionPayload = toMissionPayload(null, false, "Distribution");
assert.equal(emptyMissionPayload.primaryTask, "No mission generated yet.");
assert.equal(emptyMissionPayload.source, "TEMPLATE");
assert.equal(emptyMissionPayload.canUseAi, false);

const aiMission = selectGeneratedMission("Pricing", {
  primaryTask: "Review one offer tier.",
  supportTask: "Check delivery cost.",
  doNotDoReminder: "Do not publish before review.",
  recommendedMinutes: 40,
  startNowStep: "Open the pricing sheet.",
  successDefinition: "One tier reviewed.",
  source: "AI",
});
assert.equal(aiMission.primaryTask, "Review one offer tier.");
assert.equal(aiMission.lever, "Pricing");
assert.equal(aiMission.source, "AI");

const templateMission = selectGeneratedMission("Pricing", {
  primaryTask: "Ignored fallback text.",
  supportTask: null,
  doNotDoReminder: "Ignored.",
  recommendedMinutes: 10,
  startNowStep: "Ignored.",
  successDefinition: "Ignored.",
  source: "TEMPLATE",
});
assert.equal(templateMission.primaryTask, DETERMINISTIC_MISSIONS.Pricing.primaryTask);
assert.equal(templateMission.source, "TEMPLATE");

const firstWeek = new Date(2026, 5, 1);
const secondWeek = new Date(2026, 5, 8);
const weeklyRevenues: WeeklyRevenueRecord[] = [
  {
    weekStart: firstWeek,
    revenueCents: 6000,
    trafficSessions: 30,
    leadsGenerated: 4,
    closedSales: 1,
    churnedCustomers: 0,
    grossMarginPct: 55,
  },
  {
    weekStart: secondWeek,
    revenueCents: 12000,
    trafficSessions: 90,
    leadsGenerated: 10,
    closedSales: 2,
    churnedCustomers: 0,
    grossMarginPct: 60,
  },
];
const reportLogs: DatedWorkLogRecord[] = [
  { date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 },
  { date: new Date(2026, 5, 9), category: "LEVER", minutes: 120 },
  { date: new Date(2026, 5, 10), category: "MAINTENANCE", minutes: 60 },
];

const weeklyReport = calculateWeeklyReport({
  weekStart: secondWeek,
  revenues: weeklyRevenues,
  logs: reportLogs,
  strategy: {
    selectedLever: "Conversion",
    reasoningSummary: "Conversion is the current constrained step.",
    growthStatus: "within_target",
    executionStatus: "strong",
    driftStatus: "low",
    allocationAdjustment: "none",
  },
  fullLoggingEnabled: true,
});
assert.equal(weeklyReport.revenue, 120);
assert.equal(weeklyReport.revenueStatus, "available");
assert.equal(weeklyReport.focusedEhr, 60);
assert.equal(weeklyReport.focusedEhrStatus, "available");
assert.equal(weeklyReport.totalEhr, 40);
assert.equal(weeklyReport.totalEhrStatus, "available");
assert.equal(weeklyReport.slope, 0);
assert.equal(weeklyReport.slopeStatus, "available");
assert.equal(weeklyReport.stage, "Stability");
assert.equal(weeklyReport.momentum, "below required slope");
assert.equal(weeklyReport.lever, "Conversion");
assert.equal(weeklyReport.weeklySignals.trafficSessions, 90);
assert.deepEqual(weeklyReport.chartData, [
  { week: "W1", revenue: 60, ehr: 60, ehrStatus: "available" },
  { week: "W2", revenue: 120, ehr: 60, ehrStatus: "available" },
]);

const assetBuildWeeklyReport = calculateWeeklyReport({
  weekStart: firstWeek,
  revenues: [weeklyRevenues[0]!],
  logs: [{ date: new Date(2026, 5, 2), category: "ASSET_BUILD", minutes: 60 }],
  strategy: null,
  fullLoggingEnabled: false,
});
assert.equal(assetBuildWeeklyReport.focusedEhr, 60);
assert.equal(assetBuildWeeklyReport.focusedEhrStatus, "available");
assert.equal(assetBuildWeeklyReport.totalEhr, 60);
assert.equal(assetBuildWeeklyReport.slope, null);
assert.equal(assetBuildWeeklyReport.slopeStatus, "insufficient_history");
assert.deepEqual(assetBuildWeeklyReport.chartData, [
  { week: "W1", revenue: 60, ehr: 60, ehrStatus: "available" },
]);

const monthlyReport = calculateMonthlyReport({
  now: new Date(2026, 3, 1),
  createdAt: new Date(2026, 0, 1),
  weeks: weeklyRevenues,
  logs: reportLogs,
});
assert.equal(monthlyReport.monthsActive, 2);
assert.equal(monthlyReport.totalRevenue, 180);
assert.equal(monthlyReport.totalRevenueStatus, "available");
assert.equal(monthlyReport.totalHours, 4);
assert.equal(monthlyReport.totalHoursStatus, "available");
assert.equal(monthlyReport.averageEhr, 45);
assert.equal(monthlyReport.averageEhrStatus, "available");
assert.equal(monthlyReport.slope, 0);
assert.equal(monthlyReport.slopeStatus, "available");
assert.deepEqual(monthlyReport.trend, [
  { period: "W1", revenue: 60, ehr: 60, ehrStatus: "available" },
  { period: "W2", revenue: 120, ehr: 60, ehrStatus: "available" },
]);

const noLogWeeklyReport = calculateWeeklyReport({
  weekStart: firstWeek,
  revenues: [weeklyRevenues[0]!],
  logs: [],
  strategy: null,
  fullLoggingEnabled: true,
});
assert.equal(noLogWeeklyReport.revenue, 60);
assert.equal(noLogWeeklyReport.revenueStatus, "available");
assert.equal(noLogWeeklyReport.focusedEhr, null);
assert.equal(noLogWeeklyReport.focusedEhrStatus, "missing_hours");
assert.equal(noLogWeeklyReport.totalEhr, null);
assert.equal(noLogWeeklyReport.totalEhrStatus, "missing_hours");
assert.equal(noLogWeeklyReport.slope, null);
assert.equal(noLogWeeklyReport.slopeStatus, "insufficient_history");
assert.equal(noLogWeeklyReport.stage, null);
assert.equal(noLogWeeklyReport.targetRange, null);
assert.equal(noLogWeeklyReport.momentum, null);
assert.equal(noLogWeeklyReport.scenarioRange, null);
assert.deepEqual(noLogWeeklyReport.chartData, [
  { week: "W1", revenue: 60, ehr: null, ehrStatus: "missing_hours" },
]);

const twoWeekNoLogWeeklyReport = calculateWeeklyReport({
  weekStart: secondWeek,
  revenues: weeklyRevenues,
  logs: [],
  strategy: null,
  fullLoggingEnabled: true,
});
assert.equal(twoWeekNoLogWeeklyReport.slope, null);
assert.equal(twoWeekNoLogWeeklyReport.slopeStatus, "insufficient_history");
assert.deepEqual(twoWeekNoLogWeeklyReport.chartData, [
  { week: "W1", revenue: 60, ehr: null, ehrStatus: "missing_hours" },
  { week: "W2", revenue: 120, ehr: null, ehrStatus: "missing_hours" },
]);

const maintenanceOnlyLogs: DatedWorkLogRecord[] = [
  { date: new Date(2026, 5, 2), category: "MAINTENANCE", minutes: 60 },
];
const maintenanceOnlyWeeklyReport = calculateWeeklyReport({
  weekStart: firstWeek,
  revenues: [weeklyRevenues[0]!],
  logs: maintenanceOnlyLogs,
  strategy: null,
  fullLoggingEnabled: true,
});
assert.equal(maintenanceOnlyWeeklyReport.focusedEhr, null);
assert.equal(maintenanceOnlyWeeklyReport.focusedEhrStatus, "missing_hours");
assert.equal(maintenanceOnlyWeeklyReport.totalEhr, 60);
assert.equal(maintenanceOnlyWeeklyReport.totalEhrStatus, "available");
assert.deepEqual(maintenanceOnlyWeeklyReport.chartData, [
  { week: "W1", revenue: 60, ehr: null, ehrStatus: "missing_hours" },
]);

const missingRevenueWeeklyReport = calculateWeeklyReport({
  weekStart: firstWeek,
  revenues: [],
  logs: [{ date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 }],
  strategy: null,
  fullLoggingEnabled: false,
});
assert.equal(missingRevenueWeeklyReport.revenue, null);
assert.equal(missingRevenueWeeklyReport.revenueStatus, "missing");
assert.equal(missingRevenueWeeklyReport.focusedEhr, null);
assert.equal(missingRevenueWeeklyReport.focusedEhrStatus, "missing_revenue");
assert.equal(missingRevenueWeeklyReport.totalEhr, null);
assert.equal(missingRevenueWeeklyReport.totalEhrStatus, "missing_revenue");
assert.equal(missingRevenueWeeklyReport.stage, null);
assert.equal(missingRevenueWeeklyReport.slopeStatus, "insufficient_history");

const zeroRevenueWeeklyReport = calculateWeeklyReport({
  weekStart: firstWeek,
  revenues: [{ ...weeklyRevenues[0]!, revenueCents: 0 }],
  logs: [{ date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 }],
  strategy: null,
  fullLoggingEnabled: false,
});
assert.equal(zeroRevenueWeeklyReport.revenue, 0);
assert.equal(zeroRevenueWeeklyReport.revenueStatus, "available");
assert.equal(zeroRevenueWeeklyReport.focusedEhr, 0);
assert.equal(zeroRevenueWeeklyReport.focusedEhrStatus, "available");
assert.equal(zeroRevenueWeeklyReport.totalEhr, 0);
assert.equal(zeroRevenueWeeklyReport.totalEhrStatus, "available");
assert.equal(zeroRevenueWeeklyReport.stage, "Survival");
assert.deepEqual(zeroRevenueWeeklyReport.chartData, [
  { week: "W1", revenue: 0, ehr: 0, ehrStatus: "available" },
]);

const sparseWeeklyReport = calculateWeeklyReport({
  weekStart: secondWeek,
  revenues: weeklyRevenues,
  logs: [{ date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 }],
  strategy: null,
  fullLoggingEnabled: false,
});
assert.equal(sparseWeeklyReport.slope, null);
assert.equal(sparseWeeklyReport.slopeStatus, "insufficient_history");
assert.deepEqual(sparseWeeklyReport.chartData, [
  { week: "W1", revenue: 60, ehr: 60, ehrStatus: "available" },
  { week: "W2", revenue: 120, ehr: null, ehrStatus: "missing_hours" },
]);

const negativeSlopeWeeklyReport = calculateWeeklyReport({
  weekStart: secondWeek,
  revenues: [
    { ...weeklyRevenues[0]!, revenueCents: 12000 },
    { ...weeklyRevenues[1]!, revenueCents: 6000 },
  ],
  logs: [
    { date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 },
    { date: new Date(2026, 5, 9), category: "LEVER", minutes: 60 },
  ],
  strategy: null,
  fullLoggingEnabled: false,
});
assert.equal(negativeSlopeWeeklyReport.slope, -50);
assert.equal(negativeSlopeWeeklyReport.slopeStatus, "available");

const noLogMonthlyReport = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: [weeklyRevenues[0]!],
  logs: [],
});
assert.equal(noLogMonthlyReport.totalRevenue, 60);
assert.equal(noLogMonthlyReport.totalRevenueStatus, "available");
assert.equal(noLogMonthlyReport.totalHours, null);
assert.equal(noLogMonthlyReport.totalHoursStatus, "missing");
assert.equal(noLogMonthlyReport.averageEhr, null);
assert.equal(noLogMonthlyReport.averageEhrStatus, "missing_hours");
assert.equal(noLogMonthlyReport.slope, null);
assert.equal(noLogMonthlyReport.slopeStatus, "insufficient_history");
assert.deepEqual(noLogMonthlyReport.trend, [
  { period: "W1", revenue: 60, ehr: null, ehrStatus: "missing_hours" },
]);

const twoWeekNoLogMonthlyReport = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: weeklyRevenues,
  logs: [],
});
assert.equal(twoWeekNoLogMonthlyReport.slope, null);
assert.equal(twoWeekNoLogMonthlyReport.slopeStatus, "insufficient_history");
assert.deepEqual(twoWeekNoLogMonthlyReport.trend, [
  { period: "W1", revenue: 60, ehr: null, ehrStatus: "missing_hours" },
  { period: "W2", revenue: 120, ehr: null, ehrStatus: "missing_hours" },
]);

const maintenanceOnlyMonthlyReport = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: [weeklyRevenues[0]!],
  logs: maintenanceOnlyLogs,
});
assert.equal(maintenanceOnlyMonthlyReport.totalHours, 1);
assert.equal(maintenanceOnlyMonthlyReport.totalHoursStatus, "available");
assert.equal(maintenanceOnlyMonthlyReport.averageEhr, 60);
assert.equal(maintenanceOnlyMonthlyReport.averageEhrStatus, "available");
assert.deepEqual(maintenanceOnlyMonthlyReport.trend, [
  { period: "W1", revenue: 60, ehr: null, ehrStatus: "missing_hours" },
]);

const missingRevenueMonthlyReport = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: [],
  logs: [{ date: new Date(2026, 5, 2), category: "LEVER", minutes: 60 }],
});
assert.equal(missingRevenueMonthlyReport.totalRevenue, null);
assert.equal(missingRevenueMonthlyReport.totalRevenueStatus, "missing");
assert.equal(missingRevenueMonthlyReport.totalHours, 1);
assert.equal(missingRevenueMonthlyReport.averageEhr, null);
assert.equal(missingRevenueMonthlyReport.averageEhrStatus, "missing_revenue");
assert.equal(missingRevenueMonthlyReport.slopeStatus, "insufficient_history");
assert.deepEqual(missingRevenueMonthlyReport.trend, []);

const roundingMonthlyReport = calculateMonthlyReport({
  now: new Date(2026, 6, 1),
  createdAt: new Date(2026, 5, 1),
  weeks: [{ ...weeklyRevenues[0]!, revenueCents: 6000 }],
  logs: [{ date: new Date(2026, 5, 2), category: "LEVER", minutes: 1 }],
});
assert.equal(roundingMonthlyReport.totalRevenue, 60);
assert.equal(roundingMonthlyReport.totalHours, 0.02);
assert.equal(roundingMonthlyReport.averageEhr, 3600);
assert.equal(roundingMonthlyReport.averageEhrStatus, "available");

console.log("PASS: deterministic core workflows verified.");
