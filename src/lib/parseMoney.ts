export function parseMoney(value: string): number | null {
  const input = value.trim();
  const accounting = input.startsWith("(") && input.endsWith(")");
  const amount = accounting ? input.slice(1, -1).trim() : input;
  const parts =
    /^([+-]?)\s*\$?\s*((?:\d{1,3}(?:,\d{3})+|\d+))(?:\.(\d{1,2}))?$/.exec(
      amount,
    );
  if (!parts || (accounting && parts[1])) return null;

  const dollars = parts[2]!.replaceAll(",", "");
  const cents = Number(dollars + (parts[3] ?? "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents)) return null;
  return accounting || parts[1] === "-" ? -cents : cents;
}
