import { formatDateOnly } from "@/core/date-only";

const DATE_ONLY_FIELD_NAMES = new Set([
  "date",
  "weekStart",
  "weekWindowEnd",
  "pauseUntil",
  "startDate",
  "endDate",
  "lastPauseEnd",
  "lastLeverLogDate",
  "historyStart",
  "weekEnd",
]);

const serializeValue = (value: unknown, fieldName?: string): unknown => {
  if (value instanceof Date) {
    return fieldName && DATE_ONLY_FIELD_NAMES.has(fieldName)
      ? formatDateOnly(value)
      : value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeValue(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, serializeValue(item, key)]),
    );
  }

  return value;
};

export const serializeDateOnlyTransport = <T>(value: T): unknown =>
  serializeValue(value);

export const isDateOnlyTransportField = (fieldName: string): boolean =>
  DATE_ONLY_FIELD_NAMES.has(fieldName);
