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

const validatedTimeZones = new Set<string>();

export const validateIanaTimeZone = (value: string) => {
  const timeZone = value.trim();
  if (!timeZone) {
    throw new RangeError("Time zone is required");
  }

  if (!validatedTimeZones.has(timeZone)) {
    // Intl validates IANA time-zone identifiers and throws for invalid values.
    dateOnlyInTimeZone(new Date(0), timeZone);
    validatedTimeZones.add(timeZone);
  }

  return timeZone;
};

export const todayDate = (now: Date, timeZone: string): Date =>
  parseDateOnly(dateOnlyInTimeZone(now, validateIanaTimeZone(timeZone)));

export const startOfDay = (date: Date) => canonicalDateOnly(date);

export const startOfWeekMonday = (date: Date) =>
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
