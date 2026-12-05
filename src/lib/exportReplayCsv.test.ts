import { expect, it } from "vitest";
import { createReplayCsv } from "./exportReplayCsv";
import { parseBalanceCsv } from "./parseBalanceCsv";

it("exports the first breach, exact amounts and timestamps that can be imported again", () => {
  const points = [
    {
      time: Date.UTC(2026, 2, 13, 16),
      balanceCents: 1042025,
      floorCents: 900000,
    },
    {
      time: Date.UTC(2026, 2, 14, 15, 42),
      balanceCents: 940025,
      floorCents: 942025,
    },
    {
      time: Date.UTC(2026, 2, 14, 16),
      balanceCents: 942025,
      floorCents: 942025,
    },
  ];
  const csv = createReplayCsv({
    points,
    firstBreachIndex: 1,
    startingFloorCents: 900000,
  });
  expect(csv.split("\r\n")[2]).toBe(
    "2026-03-14T15:42:00.000Z,9400.25,9420.25,First breach",
  );
  expect(csv.split("\r\n")[3]).toContain("At or below limit");
  expect(parseBalanceCsv(csv)).toEqual({
    kind: "ready",
    points: points.map(({ time, balanceCents }) => ({ time, balanceCents })),
  });
});
