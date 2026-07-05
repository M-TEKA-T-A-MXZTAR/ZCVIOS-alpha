import { parseDateOnly } from "@/core/date-only";

export const displayDateOnly = (value: string): string => {
  const date = parseDateOnly(value);
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = String(date.getUTCFullYear());
  return `${day}/${month}/${year}`;
};
