// The wire value is a wall-clock minute. Only calendar arithmetic uses UTC, so
// crossing a daylight-saving transition cannot change a selected day or hour.
export function isLocalDateTime(value: string) {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return false;
  const date = new Date(value + "Z");
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

function two(value: number) {
  return String(value).padStart(2, "0");
}

export function localMinute(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, "0");
  return year + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate()) +
    "T" + two(date.getHours()) + ":" + two(date.getMinutes());
}

export type DateTimeRange = { min: string; max: string };

export function dateTimeRange(min?: string, max?: string): DateTimeRange | null {
  const lower = min || "0001-01-01T00:00";
  const upper = max || "9999-12-31T23:59";
  if (!isLocalDateTime(lower) || !isLocalDateTime(upper) || lower > upper) return null;
  return { min: lower, max: upper };
}

// Fixed-width dates and minutes sort chronologically without timezone conversion.
export function clamp(value: string, { min, max }: DateTimeRange) {
  return value < min ? min : value > max ? max : value;
}

function calendarDate(date: Date) {
  const year = date.getUTCFullYear();
  return year > 0 && year <= 9999 ? date.toISOString().slice(0, 10) : "";
}

export function addDays(day: string, offset: number) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return calendarDate(date);
}

export function addMonths(day: string, offset: number) {
  const date = new Date(day);
  const targetDay = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + offset + 1, 0);
  date.setUTCDate(Math.min(targetDay, date.getUTCDate()));
  return calendarDate(date);
}

export function weekDay(day: string) {
  return (new Date(day).getUTCDay() + 6) % 7;
}

export function calendarRows(day: string) {
  const first = day.slice(0, 8) + "01";
  const offset = weekDay(first);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, index) => addDays(first, week * 7 + index - offset)));
}

// A boundary hour is available if at least one minute in it is allowed.
export function timeOptions(value: string, part: "hour" | "minute", range: DateTimeRange) {
  const start = part === "hour" ? 11 : 14;
  const min = range.min.slice(0, start + 2);
  const max = range.max.slice(0, start + 2);
  return Array.from({ length: part === "hour" ? 24 : 60 }, (_, index) => {
    const text = two(index);
    const prefix = value.slice(0, start) + text;
    return { text, disabled: prefix < min || prefix > max };
  });
}
