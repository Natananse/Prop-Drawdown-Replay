import {
  calculateLossFloor,
  calculateStartingLossFloor,
} from "./calculateLossFloor";
import { findFirstBreach } from "./findFirstBreach";
import type {
  BalancePoint,
  ReplayPoint,
  ReplayResult,
  ReplayRules,
} from "./replayTypes";

export function replayBalances(
  balances: readonly BalancePoint[],
  rules: ReplayRules,
): ReplayResult {
  const startingFloorCents = calculateStartingLossFloor(rules);
  const points: ReplayPoint[] = [];
  let floorCents = startingFloorCents;
  let previous: BalancePoint | undefined;

  for (const current of balances) {
    floorCents = calculateLossFloor(floorCents, current, previous, rules);
    points.push({ ...current, floorCents });
    previous = current;
  }

  return {
    points,
    firstBreachIndex: findFirstBreach(points),
    startingFloorCents,
  };
}
