import {
  parseBalanceCsv,
  type BalanceCsvResult,
  type ColumnMapping,
} from "./parseBalanceCsv";

export type CsvRequest = { text: string; mapping?: Partial<ColumnMapping> };
export type CsvView = {
  parsed: BalanceCsvResult;
  columns?: string[];
  chosen?: Partial<ColumnMapping>;
};

export function readBalanceData({ text, mapping }: CsvRequest): CsvView {
  const detected = parseBalanceCsv(text);
  if (detected.kind !== "mapping") return { parsed: detected };
  const chosen = mapping ?? detected.suggested;
  const { date, balance, time } = chosen;
  const parsed =
    mapping && date !== undefined && balance !== undefined
      ? parseBalanceCsv(text, { date, balance, time })
      : detected;
  return { parsed, columns: detected.columns, chosen };
}
