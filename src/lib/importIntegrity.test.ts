import { describe, expect, it } from "vitest";
import { parseBalanceCsv } from "./parseBalanceCsv";
import { readBalanceData } from "./readBalanceData";

describe("timestamp precision", () => {
  it("reports the physical row before fractional seconds could collapse into a tie", () => {
    const text =
      "Date and time,Balance\n2026-03-14T15:42:00.347Z,10000\n2026-03-14T15:42:00.346900Z,9400";
    expect(parseBalanceCsv(text)).toMatchObject({
      kind: "error",
      message: expect.stringMatching(
        /Row 3.*millisecond.*Sort the rows.*three digits/,
      ),
    });
  });

  it("reads surplus zeros with no loss of precision in a separate clock column", () => {
    expect(
      parseBalanceCsv("Date,Time,Balance\n2026-03-14,15:42:00.000000000,9400"),
    ).toEqual({
      kind: "ready",
      points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940000 }],
    });
    expect(
      parseBalanceCsv("Date,Time,Balance\n2026-03-14,15:42:00.000000001,9400"),
    ).toMatchObject({
      kind: "error",
      message: expect.stringContaining("Row 2 has time finer"),
    });
  });
});

describe("choosing timestamp columns", () => {
  it("uses a full execution timestamp even when a Date column appears first", () => {
    const text =
      "Date,Execution Timestamp,Balance\n2026-03-14,2026-03-14T15:42Z,9400";
    expect(readBalanceData({ text }).parsed).toEqual({
      kind: "ready",
      points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940000 }],
    });
  });

  it("keeps two usable timestamps available for manual selection", () => {
    const text =
      "Date,Open time,Execution Timestamp,Balance\n2026-03-14,2026-03-14 09:30,2026-03-14 15:42,9400";
    const options = readBalanceData({ text });
    expect(options).toMatchObject({
      parsed: { kind: "mapping" },
      chosen: { balance: 3 },
      columns: ["Date", "Open time", "Execution Timestamp", "Balance"],
    });
    for (const [column, hours, minutes] of [
      [1, 9, 30],
      [2, 15, 42],
    ]) {
      const result = readBalanceData({
        text,
        mapping: { date: column, balance: 3 },
      });
      expect(result.parsed).toEqual({
        kind: "ready",
        points: [
          { time: Date.UTC(2026, 2, 14, hours, minutes), balanceCents: 940000 },
        ],
      });
    }
  });
});

describe("CSV row width", () => {
  it("rejects a short row before a P&L amount can shift into balance", () => {
    const text = "Date and time,Notes,Balance,P&L\n2026-03-14 15:42,9400,-200";
    expect(parseBalanceCsv(text)).toMatchObject({
      kind: "error",
      message: expect.stringMatching(/Row 2 has 3 of 4 columns.*missing value/),
    });
  });

  it("accepts an explicitly empty note while preserving column positions", () => {
    const text = "Date and time,Notes,Balance,P&L\n2026-03-14 15:42,,9400,-200";
    expect(parseBalanceCsv(text)).toEqual({
      kind: "ready",
      points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940000 }],
    });
  });

  it("checks manually selected columns for short rows", () => {
    const text = "Date and time,Notes,Account,P&L\n2026-03-14 15:42,9400,-200";
    expect(
      readBalanceData({ text, mapping: { date: 0, balance: 2 } }),
    ).toMatchObject({
      parsed: {
        kind: "error",
        message: expect.stringContaining("Row 2 has 3 of 4 columns"),
      },
    });
  });

  it.each([
    [",9400", "no date"],
    ["2026-03-14 15:42,", "no balance"],
  ])(
    "identifies explicitly empty fields in an otherwise short row",
    (row, issue) => {
      expect(parseBalanceCsv("Date,Balance,Note\n" + row)).toMatchObject({
        kind: "error",
        message: expect.stringContaining("Row 2 has " + issue),
      });
    },
  );
});
