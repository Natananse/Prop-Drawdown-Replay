import { parseMoney } from "./parseMoney";
import { parseTimestamp } from "./parseTimestamp";
import type { CsvRow } from "./readCsvRows";

export type ColumnMapping = { date: number; balance: number; time?: number };

function uniqueColumn(indexes: number[]): number | undefined {
  return indexes.length === 1 ? indexes[0] : undefined;
}

const dateOnly = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/;
const clockOnly = /^\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;

export function detectBalanceColumns(rows: CsvRow[]) {
  const first = rows[0]!.cells;
  const hasHeader = !first.some(
    (cell) =>
      parseMoney(cell) !== null ||
      /^\d{4}[-/]/.test(cell) ||
      clockOnly.test(cell),
  );
  const data = hasHeader ? rows.slice(1) : rows;
  const columns = first.map(
    (cell, index) => (hasHeader && cell) || `Column ${index + 1}`,
  );
  const headers = columns.map((name) =>
    name.toLowerCase().replace(/[^a-z0-9]/g, ""),
  );
  const samples = columns.map(
    (_, col) =>
      data
        .slice(0, 12)
        .map((row) => row.cells[col])
        .find((value) => value) ?? "",
  );
  const indices = columns.map((_, index) => index);

  const namedDates = indices.filter((index) =>
    /^(dateandtime|datetime|timestamp|date|tradedate|tradedatetime|recordedat|executiontime|executiontimestamp)$/.test(
      headers[index]!,
    ),
  );
  const fullTimestamps = indices.filter(
    (index) => parseTimestamp(samples[index]!) !== null,
  );
  const dateOnlyColumns = indices.filter((index) =>
    dateOnly.test(samples[index]!),
  );
  const dateCandidates = namedDates.length ? namedDates : dateOnlyColumns;
  const date = uniqueColumn(
    fullTimestamps.length ? fullTimestamps : dateCandidates,
  );
  const times = indices.filter((index) =>
    /^(time|tradetime|clocktime)$/.test(headers[index]!),
  );
  const clockColumns = indices.filter((index) =>
    clockOnly.test(samples[index]!),
  );
  const dateNeedsTime =
    date !== undefined && parseTimestamp(samples[date]!) === null;
  const timeCandidates = times.length ? times : clockColumns;
  const time = dateNeedsTime ? uniqueColumn(timeCandidates) : undefined;
  const needsTimeChoice = dateNeedsTime && timeCandidates.length > 1;

  const namedBalances = indices.filter((index) =>
    /^(balance|balanceusd|balanceafter|balanceaftertrade|accountbalance|accountbalanceusd|closingbalance|endingbalance|cashbalance|runningbalance)$/.test(
      headers[index]!,
    ),
  );
  const moneyColumns = indices.filter(
    (index) => parseMoney(samples[index]!) !== null,
  );
  // A labelled P&L or trade price can look exactly like an account balance.
  const balance = uniqueColumn(hasHeader ? namedBalances : moneyColumns);
  const suggested: Partial<ColumnMapping> = {};
  if (date !== undefined) suggested.date = date;
  if (balance !== undefined) suggested.balance = balance;
  if (time !== undefined && time !== date) suggested.time = time;
  return { data, columns, suggested, needsTimeChoice };
}
