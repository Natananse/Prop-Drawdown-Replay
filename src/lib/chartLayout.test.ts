import { describe, expect, it } from "vitest";
import { chartLayout } from "./chartLayout";

const first = Date.UTC(2026, 0, 1);

describe("balance plot geometry", () => {
  it("distinguishes small changes on a six-figure account", () => {
    const layout = chartLayout(
      [{ time: first, balanceCents: 10_000_400, floorCents: 10_000_000 }],
      280,
      240,
    );
    expect(layout.moneyLabels.map((tick) => tick.label)).toEqual([
      "$100,000",
      "$100,001",
      "$100,002",
      "$100,003",
      "$100,004",
    ]);
  });

  it("keeps a single entry with equal balance and floor inside both axes", () => {
    const layout = chartLayout(
      [{ time: first, balanceCents: 0, floorCents: 0 }],
      240,
      180,
    );
    const [{ x, balanceY, floorY }] = layout.positions;
    expect(x).toBeCloseTo((layout.left + layout.right) / 2);
    expect(balanceY).toBeGreaterThan(layout.top);
    expect(balanceY).toBeLessThan(layout.bottom);
    expect(balanceY).toBe(floorY);
    expect(layout.axisLabels).toHaveLength(1);
  });

  it("draws the limit as a step at the observation that changes it", () => {
    const layout = chartLayout(
      [
        { time: first, balanceCents: 150, floorCents: 100 },
        { time: first + 1000, balanceCents: 120, floorCents: 120 },
        { time: first + 1000, balanceCents: 80, floorCents: 120 },
      ],
      360,
      240,
    );
    const [a, b, c] = layout.positions;
    expect(b.x).toBe(c.x);
    expect(b.balanceY).toBe(b.floorY);
    expect(c.balanceY).toBeGreaterThan(c.floorY);
    expect(layout.floorLine).toBe(
      `M${a.x},${a.floorY} H${b.x}V${b.floorY} H${c.x}V${c.floorY}`,
    );
  });

  it("drops crowded millisecond labels without changing the time scale", () => {
    const times = [0, 1, 2, 3, 400].map((offset) => first + offset);
    const layout = chartLayout(
      times.map((time) => ({ time, balanceCents: 100, floorCents: 90 })),
      280,
      240,
    );
    expect(layout.axisLabels.length).toBeLessThan(times.length);
    expect(layout.positions[1].x - layout.positions[0].x).toBeCloseTo(
      (layout.right - layout.left) / 400,
    );
  });
});
