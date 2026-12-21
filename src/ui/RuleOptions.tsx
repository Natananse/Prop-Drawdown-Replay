import { useId } from "react";
import type { LossLimitMode } from "../engine/replayTypes";
import styles from "./RuleOptions.module.scss";
import tool from "./ReplayTool.module.scss";

const modes = {
  "end-of-day": {
    name: "End of day",
    description:
      "A new closing high raises the limit for the next trading day.",
    path: "M2 26H24V20H44V12H62",
  },
  intraday: {
    name: "Intraday",
    description: "Each new balance high raises the limit immediately.",
    path: "M2 26H12V23H21V19H30V16H42V12H54V7H62",
  },
  fixed: {
    name: "Fixed",
    description:
      "The loss limit stays at its starting value throughout the replay.",
    path: "M2 21H62",
  },
};
const modeOrder: LossLimitMode[] = ["end-of-day", "intraday", "fixed"];

export function RuleOptions({
  value,
  onChange,
  compact = false,
}: {
  value: LossLimitMode;
  onChange: (mode: LossLimitMode) => void;
  compact?: boolean;
}) {
  const name = useId();
  return (
    <fieldset
      className={compact ? styles.compact : styles.choices}
      aria-describedby={compact ? undefined : "rule-help"}
    >
      <legend>Loss limit rule</legend>
      <div className={styles.options}>
        {modeOrder.map((mode) => (
          <label
            key={mode}
            className={styles.choice}
            title={compact ? modes[mode].description : undefined}
          >
            <input
              type="radio"
              name={name}
              value={mode}
              checked={value === mode}
              onChange={() => onChange(mode)}
            />
            {!compact && (
              <span className={styles.indicator} aria-hidden="true" />
            )}
            <svg viewBox="0 0 64 32" fill="none" aria-hidden="true">
              {!compact && <path className={styles.baseline} d="M2 29H62" />}
              <path d={modes[mode].path} />
            </svg>
            <span>{modes[mode].name}</span>
          </label>
        ))}
      </div>
      {!compact && (
        <p className={tool.hint} id="rule-help">
          {modes[value].description}
        </p>
      )}
    </fieldset>
  );
}
