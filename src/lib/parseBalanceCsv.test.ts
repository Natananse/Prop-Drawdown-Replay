import { describe, expect, it } from "vitest";
import { exampleBalanceCsv } from "./exampleBalanceCsv";
import { parseBalanceCsv } from "./parseBalanceCsv";

describe("balance imports", () => {
  it("loads the example chronologically and preserves the closing balance", () => {
    const result = parseBalanceCsv(exampleBalanceCsv);
    expect(result.kind).toBe("ready");
    if (result.kind !== "ready") return;
    expect(result.points).toHaveLength(16);
    expect(result.points[9]?.balanceCents).toBe(1042000);
    expect(result.points.at(-1)).toEqual({
      time: Date.UTC(2026, 2, 14, 15, 42),
      balanceCents: 940000,
    });
  });

  it("reads quoted values, escaped quotes, blank lines and a BOM", () => {
    const result = parseBalanceCsv(
      '\uFEFF\nNotes,Account balance,Timestamp\r\n"say ""hello"", twice","$10,234.05",2026-03-14T15:42Z\r\n',
    );
    expect(result).toEqual({
      kind: "ready",
      points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 1023405 }],
    });
  });

  it.each(["\t", ",", ";"])(
    "reads separate date and time columns using %j",
    (separator) => {
      const lines = [
        ["Time", "Balance", "Date"],
        ["15:42", "9400.25", "2026-03-14"],
      ];
      const text = lines.map((line) => line.join(separator)).join("\n");
      expect(parseBalanceCsv(text)).toEqual({
        kind: "ready",
        points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940025 }],
      });
    },
  );

  it("infers headerless data and sorts it by timestamp", () => {
    const result = parseBalanceCsv(
      "9400,2026-03-14 15:42\n10000,2026-03-12 09:30",
    );
    expect(result).toEqual({
      kind: "ready",
      points: [
        { time: Date.UTC(2026, 2, 12, 9, 30), balanceCents: 1000000 },
        { time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940000 },
      ],
    });
  });

  it("asks which column contains balances if there are only unrelated numeric headings", () => {
    const text = "Trade date,P&L,Amount\n2026-03-14 15:42,-20,9400";
    expect(parseBalanceCsv(text)).toEqual({
      kind: "mapping",
      columns: ["Trade date", "P&L", "Amount"],
      suggested: { date: 0 },
    });
    expect(parseBalanceCsv(text, { date: 0, balance: 2 })).toEqual({
      kind: "ready",
      points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940000 }],
    });
  });

  it("asks for a clock column when multiple times accompany a date", () => {
    const text =
      "Date,Open time,Close time,Balance\n2026-03-14,12:00,15:42,9400";
    expect(parseBalanceCsv(text).kind).toBe("mapping");
    expect(parseBalanceCsv(text, { date: 0, balance: 3, time: 2 })).toEqual({
      kind: "ready",
      points: [{ time: Date.UTC(2026, 2, 14, 15, 42), balanceCents: 940000 }],
    });
  });

  it("keeps tied timestamps in their original order", () => {
    const result = parseBalanceCsv(
      "Date and time,Balance\n2026-03-14 01:00,0\n2026-03-14 01:00,-1",
    );
    if (result.kind !== "ready") throw new Error("Expected balances");
    expect(result.points.map((point) => point.balanceCents)).toEqual([0, -100]);
  });

  it.each<[string, RegExp]>([
    ["", /paste your dates/i],
    ["Date,Balance", /add at least one row/i],
    ["Balance\n100", /date column/i],
    [
      'Date,Balance,Notes\n2026-03-14 01:00,9400,"two\nlines"\n,9400,ok',
      /Row 4 has no date. Add one/,
    ],
    ["Date,Time,Balance\n2026-03-14,,9400", /Row 2 has no time/],
    ["Date,Balance\n2026-03-14 15:42,", /Row 2 has no balance/],
    ["Date,Balance\n2026-03-14 15:42,ten", /Row 2 needs a balance/],
    ["Date,Balance\n2026-03-14 15:42,10,000", /Row 2 has extra columns/],
    ["Date,Balance\n2026-02-30 15:42,1000", /Row 2 needs a valid date/],
    ['Date,Balance\n2026-03-14 15:42,"10', /Row 2 has an open quote/],
    ['Date,Balance\n2026-03-14 15:42,10"00', /Row 2 has a misplaced quote/],
  ])("returns a fix for %j", (input, message) => {
    expect(parseBalanceCsv(input)).toEqual({
      kind: "error",
      message: expect.stringMatching(message),
    });
  });

  it("rejects overlapping or nonexistent mapped columns", () => {
    for (const mapping of [
      { date: 0, balance: 0 },
      { date: 0, balance: 9 },
    ]) {
      expect(parseBalanceCsv(exampleBalanceCsv, mapping).kind).toBe("error");
    }
  });
});
