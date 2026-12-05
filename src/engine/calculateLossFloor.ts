import type { BalancePoint, ReplayRules } from "./replayTypes";

function tradingDay(timestamp: number, rolloverMinutes: number): number {
  return Math.floor((timestamp - rolloverMinutes * 60_000) / 86_400_000);
}

export function calculateStartingLossFloor(rules: ReplayRules): number {
  return rules.startingBalanceCents - rules.allowedLossCents;
}

export function calculateLossFloor(
  currentFloorCents: number,
  current: BalancePoint,
  previous: BalancePoint | undefined,
  rules: ReplayRules,
): number {
  if (rules.mode === "intraday") {
    return Math.max(
      currentFloorCents,
      current.balanceCents - rules.allowedLossCents,
    );
  }

  if (
    rules.mode === "end-of-day" &&
    previous &&
    tradingDay(current.time, rules.dayEndMinutes) !==
      tradingDay(previous.time, rules.dayEndMinutes)
  ) {
    // A completed day's last observation sets the floor for the following day.
    return Math.max(
      currentFloorCents,
      previous.balanceCents - rules.allowedLossCents,
    );
  }

  return currentFloorCents;
}
