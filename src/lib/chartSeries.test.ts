import { describe, expect, it } from "vitest";
import type { ReplayResult } from "../engine/replayTypes";
import { chartPointLimit, sampleReplayPoints } from "./chartSeries";

function replay(count: number): ReplayResult {
  return {
    points: Array.from({ length: count }, (_, i) => ({
      time: i * 1000,
      balanceCents: 10000 + (i % 6),
      floorCents: i < 6317 ? 4000 : 4500,
    })),
    firstBreachIndex: null,
    startingFloorCents: 4000,
  };
}

describe("chart sampling", () => {
  it("uses every point for short replays", () => {
    const result = replay(10);
    expect(sampleReplayPoints(result)).toBe(result.points);
  });

  it("retains boundaries, spikes, the first breach, and the largest floor step", () => {
    const result = replay(10000);
    result.points[5132].balanceCents = 20000;
    result.points[6544].balanceCents = 4400;
    result.points[6545].balanceCents = 200;
    result.firstBreachIndex = 6544;
    const sample = sampleReplayPoints(result);
    expect(sample.length).toBeLessThanOrEqual(chartPointLimit);
    for (const i of [0, 5132, 6316, 6317, 6543, 6544, 6545, 9999]) {
      expect(sample).toContain(result.points[i]);
    }
    expect(sample.every((p, i) => i === 0 || p.time > sample[i - 1].time)).toBe(
      true,
    );
    expect(result.points).toHaveLength(10000);
  });

  it("handles repeated timestamps without division by zero", () => {
    const result = replay(10000);
    result.points.forEach((point) => {
      point.time = 18000;
    });
    result.firstBreachIndex = 5090;
    const sample = sampleReplayPoints(result);
    expect(sample).toContain(result.points[5090]);
    expect(sample.length).toBeLessThanOrEqual(chartPointLimit);
  });
});
