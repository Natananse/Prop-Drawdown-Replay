import type { ReplayRules } from "../engine/replayTypes";
import { parseMoney } from "./parseMoney";

type RuleInputs = {
  startingBalance: string;
  allowedLoss: string;
  mode: ReplayRules["mode"];
  dayEnd: string;
};

type RuleResult =
  | { kind: "ready"; rules: ReplayRules }
  | { kind: "error"; field: keyof RuleInputs; message: string };

export function parseRuleInputs(input: RuleInputs): RuleResult {
  const startingBalanceCents = parseMoney(input.startingBalance);
  if (startingBalanceCents === null || startingBalanceCents <= 0) {
    return {
      kind: "error",
      field: "startingBalance",
      message: "Enter a starting balance above $0, for example 10,000.",
    };
  }
  const allowedLossCents = parseMoney(input.allowedLoss);
  if (allowedLossCents === null || allowedLossCents <= 0) {
    return {
      kind: "error",
      field: "allowedLoss",
      message: "Enter an allowed loss above $0, for example 1,000.",
    };
  }
  if (!["fixed", "intraday", "end-of-day"].includes(input.mode)) {
    return {
      kind: "error",
      field: "mode",
      message: "Choose when the loss limit rises.",
    };
  }

  const close = input.mode === "end-of-day" ? input.dayEnd.trim() : "00:00";
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(close)) {
    return {
      kind: "error",
      field: "dayEnd",
      message: "Enter the day’s end as a 24-hour time, for example 17:00.",
    };
  }
  const dayEndMinutes = Number(close.slice(0, 2)) * 60 + Number(close.slice(3));
  return {
    kind: "ready",
    rules: {
      mode: input.mode,
      startingBalanceCents,
      allowedLossCents,
      dayEndMinutes,
    },
  };
}
