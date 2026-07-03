import type { ReportRepository } from "./ports";
import { calculateMonthlyReport, calculateWeeklyReport } from "../core/reports";
import {
  addCalendarDays,
  canonicalDateOnly,
  endOfWeekMonday,
} from "../core/date-only";

export const createReportService = (repository: ReportRepository) => ({
  buildWeeklyReport: async (input: { userId: string; weekStart: Date }) => {
    const weekStart = canonicalDateOnly(input.weekStart);
    const historyStart = addCalendarDays(weekStart, -21);
    const weekEnd = endOfWeekMonday(weekStart);

    const snapshot = await repository.getWeeklyReportSnapshot({
      userId: input.userId,
      historyStart,
      weekStart,
      weekEnd,
    });

    return calculateWeeklyReport({
      weekStart,
      revenues: snapshot.revenues,
      logs: snapshot.logs,
      strategy: snapshot.strategy,
      fullLoggingEnabled: snapshot.fullLoggingEnabled,
    });
  },

  buildMonthlyReport: async (input: { userId: string; now: Date }) => {
    const snapshot = await repository.getMonthlyReportSnapshot(input.userId);

    return calculateMonthlyReport({
      now: canonicalDateOnly(input.now),
      createdAt: canonicalDateOnly(snapshot.createdAt),
      weeks: snapshot.weeks,
      logs: snapshot.logs,
    });
  },
});
