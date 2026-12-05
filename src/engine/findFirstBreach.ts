import type { ReplayPoint } from "./replayTypes";

export function findFirstBreach(points: readonly ReplayPoint[]): number | null {
  const firstBreach = points.findIndex(
    (point) => point.balanceCents <= point.floorCents,
  );
  return firstBreach < 0 ? null : firstBreach;
}
