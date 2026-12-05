export interface BalancePoint {
  time: number;
  balanceCents: number;
}

export type LossLimitMode = "end-of-day" | "intraday" | "fixed";

export interface ReplayRules {
  startingBalanceCents: number;
  allowedLossCents: number;
  mode: LossLimitMode;
  dayEndMinutes: number;
}

export interface ReplayPoint extends BalancePoint {
  floorCents: number;
}

export interface ReplayResult {
  points: ReplayPoint[];
  firstBreachIndex: number | null;
  startingFloorCents: number;
}
