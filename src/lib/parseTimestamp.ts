export function parseTimestamp(
  value: string,
): number | "sub-millisecond" | null {
  // Year-first input keeps a date like 03/04 from silently switching months.
  const match =
    /^(\d{4})([-/])(\d{1,2})\2(\d{1,2})[T\s]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?\s*(Z|([+-])(\d{2}):?(\d{2}))?$/i.exec(
      value.trim(),
    );
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[3]);
  const day = Number(match[4]);
  const hours = Number(match[5]);
  const minutes = Number(match[6]);
  const seconds = Number(match[7] ?? 0);
  const millis = Number((match[8] ?? "").slice(0, 3).padEnd(3, "0"));
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    hours > 23 ||
    minutes > 59 ||
    seconds > 59
  )
    return null;

  const timestamp = new Date(0);
  timestamp.setUTCFullYear(year, month - 1, day);
  timestamp.setUTCHours(hours, minutes, seconds, millis);
  if (timestamp.getUTCDate() !== day) return null;
  const offsetHours = Number(match[11] ?? 0);
  const offsetMinutes = Number(match[12] ?? 0);
  if (offsetHours > 23 || offsetMinutes > 59) return null;
  if (/[1-9]/.test((match[8] ?? "").slice(3))) return "sub-millisecond";
  const offset =
    (offsetHours * 60 + offsetMinutes) * (match[10] === "-" ? -1 : 1);
  return timestamp.getTime() - offset * 60_000;
}
