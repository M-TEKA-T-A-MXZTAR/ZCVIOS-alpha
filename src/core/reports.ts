import type {
  DatedWorkLogRecord,
  WeeklyPlanRecord,
  WeeklyRevenueRecord,
} from "@/core/domain";
import {
  calcEhr,
  illustrativeScenarioRange,
  momentumStatus,
  rollingSlope,
  stageFromEhr,
  stageTarget,
  weeklyHours,
} from "@/core/progress";

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const AVERAGE_DAYS_PER_MONTH = 30.4;

export const ILLUSTRATIVE_SCENARIO_NOTICE =
  "Illustrative only. This range is not a forecast, income prediction, or guarantee.";

export type ValueAvailability = "available" | "missing";
export type EhrAvailability = "available" | "missing_revenue" | "missing_hours";
export type SlopeAvailability = "available" | "insufficient_history";

const endOfWeekMonday = (date: Date) => {
  const end = new Date(date);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
};

const calculateEhrAvailability = (revenueCents: number | null, hours: number) => {
  if (revenueCents === null) {
    return { value: null, status: "missing_revenue" as const };
  }
  if (!hours) {
    return { value: null, status: "missing_hours" as const };
  }
  return { value: calcEhr(revenueCents, hours), status: "available" as const };
};

const calculateSlopeAvailability = (values: Array<number | null>) => {
  const consecutiveValues: number[] = [];

  for (let index = values.length - 1; index >= 0; index -= 1) {
    const value = values[index];
    if (value === null) break;
    consecutiveValues.unshift(value);
  }

  if (consecutiveValues.length < 2) {
    return { value: null, status: "insufficient_history" as const };
  }

  return {
    value: rollingSlope(consecutiveValues.slice(-4)),
    status: "available" as const,
  };
};

export interface WeeklyReportInput {
  weekStart: Date;
  revenues: WeeklyRevenueRecord[];
  logs: DatedWorkLogRecord[];
  strategy: WeeklyPlanRecord | null;
  fullLoggingEnabled: boolean;
}

export const calculateWeeklyReport = ({
  weekStart,
  revenues,
  logs,
  strategy,
  fullLoggingEnabled,
}: WeeklyReportInput) => {
  const weekEnd = endOfWeekMonday(weekStart);
  const thisWeekRevenue =
    revenues.find((item) => item.weekStart.getTime() === weekStart.getTime()) ?? null;
  const thisWeekLogs = logs.filter(
    (item) => item.date.getTime() >= weekStart.getTime() && item.date.getTime() <= weekEnd.getTime(),
  );

  const hours = weeklyHours(thisWeekLogs);
  const focusedEhrMetric = calculateEhrAvailability(
    thisWeekRevenue?.revenueCents ?? null,
    hours.focusedHours,
  );
  const totalEhrMetric = calculateEhrAvailability(
    thisWeekRevenue?.revenueCents ?? null,
    hours.totalHours,
  );

  const chartData = revenues.map((week, index) => {
    const revenueWeekEnd = endOfWeekMonday(week.weekStart);
    const weekLogs = logs.filter(
      (item) =>
        item.date.getTime() >= week.weekStart.getTime() &&
        item.date.getTime() <= revenueWeekEnd.getTime(),
    );
    const weekHours = weeklyHours(weekLogs);
    const ehrMetric = calculateEhrAvailability(week.revenueCents, weekHours.focusedHours);

    return {
      week: `W${index + 1}`,
      revenue: Number((week.revenueCents / 100).toFixed(2)),
      ehr: ehrMetric.value,
      ehrStatus: ehrMetric.status,
    };
  });

  const slopeMetric = calculateSlopeAvailability(chartData.map((item) => item.ehr));
  const stage = focusedEhrMetric.value === null ? null : stageFromEhr(focusedEhrMetric.value);
  const targetRange = stage === null ? null : stageTarget(stage);
  const momentum =
    slopeMetric.value === null || targetRange === null
      ? null
      : momentumStatus(slopeMetric.value, targetRange);
  const scenarioRange =
    focusedEhrMetric.value === null || slopeMetric.value === null
      ? null
      : illustrativeScenarioRange(focusedEhrMetric.value, slopeMetric.value);

  return {
    weekStart,
    revenue:
      thisWeekRevenue === null
        ? null
        : Number((thisWeekRevenue.revenueCents / 100).toFixed(2)),
    revenueStatus: thisWeekRevenue === null ? ("missing" as const) : ("available" as const),
    weeklySignals: {
      trafficSessions: thisWeekRevenue?.trafficSessions ?? null,
      leadsGenerated: thisWeekRevenue?.leadsGenerated ?? null,
      closedSales: thisWeekRevenue?.closedSales ?? null,
      churnedCustomers: thisWeekRevenue?.churnedCustomers ?? null,
      grossMarginPct: thisWeekRevenue?.grossMarginPct ?? null,
    },
    focusedEhr: focusedEhrMetric.value,
    focusedEhrStatus: focusedEhrMetric.status,
    totalEhr: totalEhrMetric.value,
    totalEhrStatus: totalEhrMetric.status,
    fullLoggingEnabled,
    slope: slopeMetric.value,
    slopeStatus: slopeMetric.status,
    targetRange,
    momentum,
    stage,
    scenarioRange,
    scenarioNotice: ILLUSTRATIVE_SCENARIO_NOTICE,
    lever: strategy?.selectedLever ?? "Distribution",
    bottleneckNote:
      strategy?.reasoningSummary ??
      "Waiting for sufficient revenue and execution history.",
    growthStatus: strategy?.growthStatus ?? "within_target",
    driftStatus: strategy?.driftStatus ?? "low",
    executionStatus: strategy?.executionStatus ?? "moderate",
    allocationAdjustment: strategy?.allocationAdjustment ?? "none",
    chartData,
  };
};

export interface MonthlyReportInput {
  now: Date;
  createdAt: Date;
  weeks: WeeklyRevenueRecord[];
  logs: DatedWorkLogRecord[];
}

export const calculateMonthlyReport = ({
  now,
  createdAt,
  weeks,
  logs,
}: MonthlyReportInput) => {
  const monthsActive = Math.max(
    1,
    Math.floor(
      (now.getTime() - createdAt.getTime()) /
        (MILLISECONDS_PER_DAY * AVERAGE_DAYS_PER_MONTH),
    ),
  );

  const totalRevenueCents =
    weeks.length === 0
      ? null
      : weeks.reduce((acc, item) => acc + item.revenueCents, 0);

  const totalMinutes =
    logs.length === 0
      ? null
      : logs.reduce((acc, item) => acc + item.minutes, 0);

  const totalRevenue =
    totalRevenueCents === null
      ? null
      : Number((totalRevenueCents / 100).toFixed(2));

  const totalHours =
    totalMinutes === null
      ? null
      : Number((totalMinutes / 60).toFixed(2));

  const averageEhrMetric = calculateEhrAvailability(
    totalRevenueCents,
    totalMinutes === null ? 0 : totalMinutes / 60,
  );

  const trend = weeks.map((week, index) => {
    const weekEnd = endOfWeekMonday(week.weekStart);
    const weekLogs = logs.filter(
      (item) =>
        item.date.getTime() >= week.weekStart.getTime() &&
        item.date.getTime() <= weekEnd.getTime(),
    );
    const weekHours = weeklyHours(weekLogs);
    const ehrMetric = calculateEhrAvailability(week.revenueCents, weekHours.focusedHours);

    return {
      period: `W${index + 1}`,
      revenue: Number((week.revenueCents / 100).toFixed(2)),
      ehr: ehrMetric.value,
      ehrStatus: ehrMetric.status,
    };
  });

  const slopeMetric = calculateSlopeAvailability(trend.map((item) => item.ehr));

  return {
    monthsActive,
    totalRevenue,
    totalRevenueStatus: weeks.length === 0 ? ("missing" as const) : ("available" as const),
    totalHours,
    totalHoursStatus: logs.length === 0 ? ("missing" as const) : ("available" as const),
    averageEhr: averageEhrMetric.value,
    averageEhrStatus: averageEhrMetric.status,
    slope: slopeMetric.value,
    slopeStatus: slopeMetric.status,
    trend,
    notes: [
      "Track drift logs weekly to keep EHR trend interpretation clean.",
      "Preserve one-lever discipline when slope is below target.",
      "Use pause mode when unavailable to avoid false inactivity signals.",
    ],
  };
};
