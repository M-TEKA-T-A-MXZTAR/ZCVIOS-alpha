import {
  formatDateOnly,
  isCanonicalDateOnlyStorage,
  normalizeStoredDateOnly,
} from "../src/core/date-only";
import { prisma } from "../src/lib/prisma";

type AuditRecord = {
  model: string;
  field: string;
  recordId: string;
  originalTimestamp: string;
  proposedCanonicalTimestamp: string;
  dateOnlyValue: string;
};

const inspectRows = (
  model: string,
  field: string,
  rows: Array<{ id: string; value: Date }>,
): AuditRecord[] =>
  rows.flatMap(({ id, value }) =>
    isCanonicalDateOnlyStorage(value)
      ? []
      : [
          {
            model,
            field,
            recordId: id,
            originalTimestamp: value.toISOString(),
            proposedCanonicalTimestamp: normalizeStoredDateOnly(value).toISOString(),
            dateOnlyValue: formatDateOnly(value),
          },
        ],
  );

const run = async () => {
  const [
    weeklyRevenues,
    weeklyPlans,
    workLogs,
    missions,
    pauseStarts,
    pauseEnds,
  ] = await Promise.all([
    prisma.weeklyRevenue.findMany({ select: { id: true, weekStart: true } }),
    prisma.weeklyPlan.findMany({ select: { id: true, weekStart: true } }),
    prisma.workLogSession.findMany({ select: { id: true, date: true } }),
    prisma.dailyMission.findMany({ select: { id: true, date: true } }),
    prisma.pauseWindow.findMany({ select: { id: true, startDate: true } }),
    prisma.pauseWindow.findMany({ select: { id: true, endDate: true } }),
  ]);

  const records = [
    ...inspectRows(
      "WeeklyRevenue",
      "weekStart",
      weeklyRevenues.map((row) => ({ id: row.id, value: row.weekStart })),
    ),
    ...inspectRows(
      "WeeklyPlan",
      "weekStart",
      weeklyPlans.map((row) => ({ id: row.id, value: row.weekStart })),
    ),
    ...inspectRows(
      "WorkLogSession",
      "date",
      workLogs.map((row) => ({ id: row.id, value: row.date })),
    ),
    ...inspectRows(
      "DailyMission",
      "date",
      missions.map((row) => ({ id: row.id, value: row.date })),
    ),
    ...inspectRows(
      "PauseWindow",
      "startDate",
      pauseStarts.map((row) => ({ id: row.id, value: row.startDate })),
    ),
    ...inspectRows(
      "PauseWindow",
      "endDate",
      pauseEnds.map((row) => ({ id: row.id, value: row.endDate })),
    ),
  ];

  console.log(
    JSON.stringify(
      {
        mode: "read-only",
        totalNonCanonical: records.length,
        records,
      },
      null,
      2,
    ),
  );
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
