import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { calculateStartingLossFloor } from "../engine/calculateLossFloor";
import { RuleOptions } from "./RuleOptions";
import { formatMoney } from "../lib/formatReplay";
import type { parseRuleInputs } from "../lib/parseRuleInputs";
import { Button } from "./components/button";
import { Input } from "./components/input";
import { Collapsible, CollapsibleTrigger } from "./components/collapsible";
import { StepHeading } from "./StepHeading";
import styles from "./RuleFields.module.scss";
import tool from "./ReplayTool.module.scss";

type RuleFieldsValue = Parameters<typeof parseRuleInputs>[0];
const moneyFields = [
  { key: "startingBalance", label: "Starting balance" },
  { key: "allowedLoss", label: "Allowed loss" },
] as const;

export function RuleFields({
  values,
  parsed,
  onChange,
}: {
  values: RuleFieldsValue;
  parsed: ReturnType<typeof parseRuleInputs>;
  onChange: (values: RuleFieldsValue) => void;
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  function change<K extends keyof RuleFieldsValue>(
    key: K,
    value: RuleFieldsValue[K],
  ) {
    onChange({ ...values, [key]: value });
  }
  const invalid = parsed.kind === "error" ? parsed.field : null;
  return (
    <section className={tool.step} aria-labelledby="step-1">
      <StepHeading step={1} title="Choose rules" />
      <div className={styles.fields}>
        <RuleOptions
          value={values.mode}
          onChange={(mode) => change("mode", mode)}
        />
        <div className={styles.money}>
          {moneyFields.map(({ key, label }) => (
            <div className={styles.field} key={key}>
              <label htmlFor={key}>{label}</label>
              <div className={styles.amount}>
                <span aria-hidden="true">$</span>
                <Input
                  id={key}
                  inputMode="decimal"
                  autoComplete="off"
                  value={values[key]}
                  onChange={(event) => change(key, event.target.value)}
                  aria-invalid={invalid === key}
                  aria-describedby={invalid === key ? "rule-error" : undefined}
                />
              </div>
            </div>
          ))}
        </div>
        {parsed.kind === "error" && (
          <p id="rule-error" className={tool.error} role="alert">
            {parsed.message}
          </p>
        )}
        <Collapsible
          className={styles.advanced}
          open={advancedOpen}
          onOpenChange={setAdvancedOpen}
        >
          <div className={styles.advancedRow}>
            {values.mode === "end-of-day" && (
              <CollapsibleTrigger asChild aria-controls="advanced-rules">
                <Button
                  type="button"
                  className={styles.advancedToggle}
                  variant="ghost"
                >
                  Advanced <ChevronDown aria-hidden="true" />
                </Button>
              </CollapsibleTrigger>
            )}
            {parsed.kind === "ready" && (
              <p className={styles.startingLimit}>
                Starting limit{" "}
                <b>{formatMoney(calculateStartingLossFloor(parsed.rules))}</b>
              </p>
            )}
          </div>
          {values.mode === "end-of-day" && (
            <div id="advanced-rules" hidden={!advancedOpen}>
              <div className={styles.dayStart}>
                <label htmlFor="day-start">Trading day starts at (UTC)</label>
                <Input
                  id="day-start"
                  type="time"
                  value={values.dayEnd}
                  onChange={(event) => change("dayEnd", event.target.value)}
                  aria-describedby={
                    invalid === "dayEnd" ? "rule-error" : "day-help"
                  }
                  aria-invalid={invalid === "dayEnd"}
                />
                <p id="day-help" className={tool.hint}>
                  Use the daily reset time from your account rules.
                </p>
              </div>
            </div>
          )}
        </Collapsible>
      </div>
    </section>
  );
}
