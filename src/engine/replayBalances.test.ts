import { describe, expect, it } from "vitest";
import { replayBalances } from "./replayBalances";
import type { BalancePoint, ReplayRules } from "./replayTypes";

const rules: ReplayRules = {
  startingBalanceCents: 1_000_000,
  allowedLossCents: 100_000,
  mode: "end-of-day",
  dayEndMinutes: 0,
};

function point(dateTime: string, balanceCents: number): BalancePoint {
  return { time: Date.parse(dateTime + "Z"), balanceCents };
}

describe("replayBalances", () => {
  it("returns the opening floor even when there are no observations", () => {
    expect(replayBalances([], rules)).toEqual({
      points: [],
      firstBreachIndex: null,
      startingFloorCents: 900_000,
    });
  });

  it("replays the example using the previous close across midnight", () => {
    const opening = point("2026-03-13T16:00", 1_042_000);
    const breach = point("2026-03-14T15:42", 940_000);
    expect(replayBalances([opening, breach], rules)).toEqual({
      points: [
        { ...opening, floorCents: 900_000 },
        { ...breach, floorCents: 942_000 },
      ],
      firstBreachIndex: 1,
      startingFloorCents: 900_000,
    });
  });

  it("uses the last balance of a completed day, then holds the floor through lower closes", () => {
    const balances = [
      point("2026-03-13T11:00", 1_100_000),
      point("2026-03-13T16:00", 1_040_000),
      point("2026-03-16T00:00", 1_010_000),
      point("2026-03-17T09:00", 941_000),
    ];
    const result = replayBalances(balances, rules);
    expect(result.points.map((value) => value.floorCents)).toEqual([
      900_000, 900_000, 940_000, 940_000,
    ]);
    expect(result.firstBreachIndex).toBeNull();
  });

  it("applies a custom rollover at its exact minute, even across a calendar date change", () => {
    const balances = [
      point("2026-03-13T18:00", 1_100_000),
      point("2026-03-14T15:59:59.999", 1_050_000),
      point("2026-03-14T16:00", 950_000),
    ];
    const result = replayBalances(balances, {
      ...rules,
      dayEndMinutes: 16 * 60,
    });
    expect(result.points.map((value) => value.floorCents)).toEqual([
      900_000, 900_000, 950_000,
    ]);
    expect(result.firstBreachIndex).toBe(2);
  });

  it("raises the intraday floor immediately at each new recorded high", () => {
    const balances = [
      point("2026-03-13T09:00", 990_000),
      point("2026-03-13T09:01", 1_050_000),
      point("2026-03-13T09:02", 950_001),
      point("2026-03-13T09:03", 1_070_000),
      point("2026-03-13T09:04", 969_999),
    ];
    const result = replayBalances(balances, { ...rules, mode: "intraday" });
    expect(result.points.map((value) => value.floorCents)).toEqual([
      900_000, 950_000, 950_000, 970_000, 970_000,
    ]);
    expect(result.firstBreachIndex).toBe(4);
  });

  it("holds a fixed floor across peaks and days, with cent precision", () => {
    const balances = [
      point("2026-03-13T16:00", 1_100_000),
      point("2026-03-14T10:00", 900_001),
      point("2026-03-14T12:00", 899_999),
    ];
    const result = replayBalances(balances, { ...rules, mode: "fixed" });
    expect(result.points.map((value) => value.floorCents)).toEqual([
      900_000, 900_000, 900_000,
    ]);
    expect(result.firstBreachIndex).toBe(2);
  });

  it.each(["end-of-day", "intraday", "fixed"] as const)(
    "counts touching the floor as a breach and preserves the first occurrence for %s",
    (mode) => {
      const balances = [
        point("2026-03-13T11:00", 900_000),
        point("2026-03-13T11:01", 910_000),
        point("2026-03-13T11:02", 890_000),
      ];
      const result = replayBalances(balances, { ...rules, mode });
      expect(result.firstBreachIndex).toBe(0);
      expect(result.points).toHaveLength(3);
    },
  );

  it("can replay frozen inputs and produces independent, repeatable results", () => {
    const balances = Object.freeze([
      Object.freeze(point("2026-03-13T12:00", 999_999)),
    ]);
    const frozenRules = Object.freeze({ ...rules });
    const first = replayBalances(balances, frozenRules);
    const second = replayBalances(balances, frozenRules);
    expect(first).toEqual(second);
    expect(first.points[0]).not.toBe(balances[0]);
    expect(first.points).not.toBe(second.points);
  });
});
