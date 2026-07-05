const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

declare const dateOnlyStringBrand: unique symbol;
export type DateOnlyString = string & {
  readonly [dateOnlyStringBrand]: true;
};

const assertValidInstant = (date: Date) => {
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("Invalid date value");
  }
};

const utcDateFromParts = (year: number, monthIndex: number, day: number) => {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, monthIndex, day);
  return date;
};

const daysInUtcMonth = (year: number, monthIndex: number) => {
  const lastDay = new Date(0);
  lastDay.setUTCHours(0, 0, 0, 0);
  lastDay.setUTCFullYear(year, monthIndex + 1, 0);
  return lastDay.getUTCDate();
};

export const parseDateOnly = (value: string): Date => {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) {
    throw new RangeError(`Invalid date-only value: ${value}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = utcDateFromParts(year, month - 1, day);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid date-only value: ${value}`);
  }

  return date;
};

export const formatDateOnly = (date: Date): DateOnlyString => {
  assertValidInstant(date);
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}` as DateOnlyString;
};

export const canonicalDateOnly = (date: Date): Date => parseDateOnly(formatDateOnly(date));

export const isCanonicalDateOnlyStorage = (date: Date): boolean => {
  assertValidInstant(date);
  return (
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0 &&
    date.getUTCSeconds() === 0 &&
    date.getUTCMilliseconds() === 0
  );
};

export const normalizeStoredDateOnly = (date: Date): Date => canonicalDateOnly(date);

export const addCalendarDays = (date: Date, days: number): Date => {
  if (!Number.isInteger(days)) {
    throw new RangeError("Calendar-day adjustment must be an integer");
  }

  const result = canonicalDateOnly(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

export const addCalendarYears = (date: Date, years: number): Date => {
  if (!Number.isInteger(years)) {
    throw new RangeError("Calendar-year adjustment must be an integer");
  }

  const source = canonicalDateOnly(date);
  const targetYear = source.getUTCFullYear() + years;
  const monthIndex = source.getUTCMonth();
  const day = Math.min(source.getUTCDate(), daysInUtcMonth(targetYear, monthIndex));
  return utcDateFromParts(targetYear, monthIndex, day);
};

export const startOfWeekMonday = (date: Date): Date => {
  const result = canonicalDateOnly(date);
  const day = result.getUTCDay();
  const difference = day === 0 ? -6 : 1 - day;
  return addCalendarDays(result, difference);
};

export const endOfWeekMonday = (date: Date): Date => {
  const result = addCalendarDays(startOfWeekMonday(date), 6);
  result.setUTCHours(23, 59, 59, 999);
  return result;
};

export const calendarDayDifference = (later: Date, earlier: Date): number =>
  (canonicalDateOnly(later).getTime() - canonicalDateOnly(earlier).getTime()) /
  MILLISECONDS_PER_DAY;

export const daysBetweenDateOnly = (a: Date, b: Date): number =>
  Math.abs(calendarDayDifference(a, b));

export const dateOnlyInTimeZone = (instant: Date, timeZone: string): DateOnlyString => {
  assertValidInstant(instant);
  const parts = new Intl.DateTimeFormat("en-CA-u-ca-iso8601", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);

  const values = new Map(parts.map((part) => [part.type, part.value]));
  const year = values.get("year");
  const month = values.get("month");
  const day = values.get("day");

  if (!year || !month || !day) {
    throw new RangeError(`Unable to derive date-only value for time zone: ${timeZone}`);
  }

  const value = `${year.padStart(4, "0")}-${month}-${day}`;
  parseDateOnly(value);
  return value as DateOnlyString;
};
