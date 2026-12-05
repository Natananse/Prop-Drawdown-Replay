import { describe, expect, it } from "vitest";
import { parseMoney } from "./parseMoney";
import { parseTimestamp } from "./parseTimestamp";
import { parseRuleInputs } from "./parseRuleInputs";
import { formatDateTime, formatMoney, formatTime } from "./formatReplay";

describe("dollar amounts in cents", () => {
  it.each<[string, number]>([
    ["0", 0],
    ["$0.01", 1],
    ["12.10", 1210],
    ["-1,100", -110000],
    ["($2,345.05)", -234505],
  ])("reads %s", (input, cents) => expect(parseMoney(input)).toBe(cents));
  it.each([
    "",
    "1,23",
    "1.005",
    "NaN",
    "1e2",
    "$$",
    "9007199254740992",
    "(-10.50)",
  ])("rejects %s", (input) => expect(parseMoney(input)).toBeNull());
});

describe("replay timestamps", () => {
  it("uses a predictable clock for pasted timestamps with or without an offset", () => {
    const utc = Date.UTC(2024, 1, 29, 0, 0, 1, 123);
    for (const time of [
      "2024-02-29T00:00:01.123Z",
      "2024-02-28 19:00:01.123-05:00",
      "2024/2/29 00:00:01.123",
    ]) {
      expect(parseTimestamp(time)).toBe(utc);
    }
  });
  it.each([
    "03/04/2026 11:00",
    "2025-02-29 00:00",
    "2026-00-03 00:00",
    "2026-03-14 24:00",
    "2026-03-14 15:60",
    "2026-03-14 15:00:60",
    "2026-03-14T15:00:00+24:00",
  ])("rejects %s", (input) => expect(parseTimestamp(input)).toBeNull());
});

describe("rule input", () => {
  const input = {
    startingBalance: "$10,000",
    allowedLoss: "1,000",
    mode: "end-of-day" as const,
    dayEnd: "17:30",
  };
  it("parses money and converts the day’s end to minutes", () => {
    expect(parseRuleInputs(input)).toEqual({
      kind: "ready",
      rules: {
        mode: "end-of-day",
        startingBalanceCents: 1000000,
        allowedLossCents: 100000,
        dayEndMinutes: 1050,
      },
    });
  });
  it.each([
    ["allowedLoss", "-1"],
    ["startingBalance", "0"],
    ["dayEnd", "24:00"],
  ])("identifies the incorrect %s field", (field, value) =>
    expect(parseRuleInputs({ ...input, [field]: value })).toMatchObject({
      kind: "error",
      field,
    }),
  );
  it("ignores the hidden day-end field for fixed limits", () =>
    expect(
      parseRuleInputs({ ...input, mode: "fixed", dayEnd: "" }),
    ).toMatchObject({ kind: "ready", rules: { dayEndMinutes: 0 } }));
});

it.each<[number, number, string]>([
  [0, 0, "15:42"],
  [1, 0, "15:42:01"],
  [0, 5, "15:42:00.005"],
  [1, 250, "15:42:01.250"],
])(
  "shows the recorded precision for %i seconds and %i milliseconds",
  (seconds, milliseconds, clock) => {
    const time = Date.UTC(2026, 2, 14, 15, 42, seconds, milliseconds);
    expect(formatTime(time)).toBe(clock);
    expect(formatDateTime(time)).toBe(`14 Mar at ${clock}`);
  },
);

it("shows cents when they contribute to the balance", () => {
  expect(formatMoney(940000)).toBe("$9,400");
  expect(formatMoney(940001)).toBe("$9,400.01");
});
