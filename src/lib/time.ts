import {
  addCalendarDays,
  addCalendarYears,
  calendarDayDifference,
  canonicalDateOnly,
  dateOnlyInTimeZone,
  daysBetweenDateOnly,
  endOfWeekMonday,
  formatDateOnly,
  parseDateOnly,
  startOfWeekMonday as startOfWeekMondayDateOnly,
} from "@/core/date-only";

export const DEFAULT_OPERATOR_TIME_ZONE = "Pacific/Auckland";
const validatedOperatorTimeZones = new Set<string>();

export const getOperatorTimeZone = () => {
  const configured = process.env.ZCVIOS_OPERATOR_TIME_ZONE?.trim();
  const timeZone = configured || DEFAULT_OPERATOR_TIME_ZONE;

  if (!validatedOperatorTimeZones.has(timeZone)) {
    // Intl validates IANA time-zone identifiers and throws for an invalid value.
    dateOnlyInTimeZone(new Date(0), timeZone);
    validatedOperatorTimeZones.add(timeZone);
  }

  return timeZone;
};

export const todayDate = (
  now = new Date(),
  timeZone = getOperatorTimeZone(),
): Date => parseDateOnly(dateOnlyInTimeZone(now, timeZone));

export const startOfDay = (date = new Date()) => canonicalDateOnly(date);

export const startOfWeekMonday = (date = todayDate()) =>
  startOfWeekMondayDateOnly(date);

export const formatISODate = formatDateOnly;
export const daysBetween = daysBetweenDateOnly;

export {
  addCalendarDays,
  addCalendarYears,
  calendarDayDifference,
  canonicalDateOnly,
  dateOnlyInTimeZone,
  endOfWeekMonday,
  formatDateOnly,
  parseDateOnly,
};
