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
}: {
  value: LossLimitMode;
  onChange: (mode: LossLimitMode) => void;
}) {
  return (
    <fieldset className={styles.choices} aria-describedby="rule-help">
      <legend>Loss limit rule</legend>
      <div className={styles.options}>
        {modeOrder.map((mode) => (
          <label key={mode} className={styles.choice}>
            <input
              type="radio"
              name="rule-mode"
              value={mode}
              checked={value === mode}
              onChange={() => onChange(mode)}
            />
            <span className={styles.indicator} aria-hidden="true" />
            <svg viewBox="0 0 64 32" fill="none" aria-hidden="true">
              <path className={styles.baseline} d="M2 29H62" />
              <path d={modes[mode].path} />
            </svg>
            <span>{modes[mode].name}</span>
          </label>
        ))}
      </div>
      <p className={tool.hint} id="rule-help">
        {modes[value].description}
      </p>
    </fieldset>
  );
}
