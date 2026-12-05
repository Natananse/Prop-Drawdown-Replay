import type { ReplayResult } from "../engine/replayTypes";

export const chartPointLimit = 1200;

export function sampleReplayPoints({ points, firstBreachIndex }: ReplayResult) {
  if (points.length <= chartPointLimit) return points;

  const start = points[0].time;
  const duration = points[points.length - 1].time - start;
  const bucketCount = Math.floor((chartPointLimit - 3) / 6);
  const selected = new Set<number>();

  function bucketAt(index: number) {
    const progress = duration
      ? (points[index].time - start) / duration
      : index / points.length;
    return Math.min(bucketCount - 1, Math.floor(progress * bucketCount));
  }

  let index = 0;
  while (index < points.length) {
    const first = index;
    const bucket = bucketAt(first);
    let lowest = first;
    let highest = first;
    let largestRise = 0;
    let floorChange = first;

    do {
      const point = points[index];
      if (point.balanceCents < points[lowest].balanceCents) lowest = index;
      if (point.balanceCents > points[highest].balanceCents) highest = index;
      const rise = index ? point.floorCents - points[index - 1].floorCents : 0;
      if (rise > largestRise) {
        largestRise = rise;
        floorChange = index;
      }
      index++;
    } while (index < points.length && bucketAt(index) === bucket);

    // Retain spikes and the steepest floor step even when they last a single row.
    for (const position of [first, lowest, highest, index - 1])
      selected.add(position);
    if (largestRise > 0) {
      selected.add(floorChange - 1);
      selected.add(floorChange);
    }
  }

  if (firstBreachIndex !== null) {
    for (const position of [
      firstBreachIndex - 1,
      firstBreachIndex,
      firstBreachIndex + 1,
    ]) {
      if (position >= 0 && position < points.length) selected.add(position);
    }
  }
  return Array.from(selected)
    .sort((a, b) => a - b)
    .map((position) => points[position]);
}
