import type { BalancePoint } from "../engine/replayTypes";
import {
  detectBalanceColumns,
  type ColumnMapping,
} from "./detectBalanceColumns";
import { parseMoney } from "./parseMoney";
import { parseTimestamp } from "./parseTimestamp";
import { readCsvRows } from "./readCsvRows";

export type { ColumnMapping } from "./detectBalanceColumns";
export type BalanceCsvResult =
  | { kind: "ready"; points: BalancePoint[] }
  | { kind: "error"; message: string }
  | { kind: "mapping"; columns: string[]; suggested: Partial<ColumnMapping> };

export function parseBalanceCsv(
  text: string,
  mapping?: ColumnMapping,
): BalanceCsvResult {
  const csv = readCsvRows(text);
  if ("message" in csv) return { kind: "error", message: csv.message };
  if (!csv.rows.length) {
    return {
      kind: "error",
      message: "Paste your dates and balances, or choose a CSV file.",
    };
  }
  const { data, columns, suggested, needsTimeChoice } = detectBalanceColumns(
    csv.rows,
  );
  if (columns.length < 2) {
    return {
      kind: "error",
      message:
        "Use a date column and a balance column. Separate them with a comma, tab or semicolon.",
    };
  }
  if (!data.length) {
    return {
      kind: "error",
      message:
        "Add at least one row below the column names, for example 2026-03-14 15:42,9400.",
    };
  }
  const { date, balance, time } = mapping ?? suggested;
  if (
    date === undefined ||
    balance === undefined ||
    (!mapping && needsTimeChoice)
  ) {
    return { kind: "mapping", columns, suggested };
  }
  const selected = time === undefined ? [date, balance] : [date, balance, time];
  if (
    selected.some(
      (index) =>
        !Number.isInteger(index) || index < 0 || index >= columns.length,
    )
  ) {
    return {
      kind: "error",
      message: "Choose columns that appear in this file.",
    };
  }
  if (new Set(selected).size !== selected.length) {
    return {
      kind: "error",
      message: "Choose a different column for each field.",
    };
  }
  const points: BalancePoint[] = [];
  for (const row of data) {
    const { cells, line } = row;
    if (cells.length > columns.length) {
      return {
        kind: "error",
        message: `Row ${line} has extra columns. Remove the extra separator or put double quotes around a value that contains one.`,
      };
    }
    if (cells[date] === "")
      return {
        kind: "error",
        message: `Row ${line} has no date. Add one or delete the row.`,
      };
    if (time !== undefined && cells[time] === "") {
      return {
        kind: "error",
        message: `Row ${line} has no time. Add a time such as 15:42 or delete the row.`,
      };
    }
    if (cells[balance] === "")
      return {
        kind: "error",
        message: `Row ${line} has no balance. Add one or delete the row.`,
      };
    if (cells.length < columns.length) {
      return {
        kind: "error",
        message: `Row ${line} has ${cells.length} of ${columns.length} columns. Add the missing value or leave its place empty between separators.`,
      };
    }
    const dateTime =
      time === undefined ? cells[date]! : `${cells[date]} ${cells[time]}`;
    const timestamp = parseTimestamp(dateTime);
    if (timestamp === "sub-millisecond") {
      return {
        kind: "error",
        message: `Row ${line} has time finer than a millisecond. Sort the rows by their full times, then trim fractions of a second to three digits, for example 15:42:00.123.`,
      };
    }
    if (timestamp === null) {
      return {
        kind: "error",
        message: `Row ${line} needs a valid date and time. Use a year-first date and a time, for example 2026-03-14 15:42.`,
      };
    }
    const balanceCents = parseMoney(cells[balance]!);
    if (balanceCents === null) {
      return {
        kind: "error",
        message: `Row ${line} needs a balance in dollars. Use a number with up to two decimal places, for example 9400.25.`,
      };
    }
    points.push({ time: timestamp, balanceCents });
  }
  points.sort((left, right) => left.time - right.time);
  return { kind: "ready", points };
}
