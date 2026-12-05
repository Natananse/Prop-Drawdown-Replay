import { ChevronDown, SlidersHorizontal } from "lucide-react";
import type { parseRuleInputs } from "../lib/parseRuleInputs";
import { calculateStartingLossFloor } from "../engine/calculateLossFloor";
import { formatMoney } from "../lib/formatReplay";
import { Button } from "./components/button";
import { Input } from "./components/input";
import { NativeSelect } from "./components/native-select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./components/collapsible";
import { StepHeading } from "./StepHeading";
import type { LossLimitMode } from "../engine/replayTypes";
type RuleFieldsValue = Parameters<typeof parseRuleInputs>[0];
const modeHelp = {
  "end-of-day": "A new closing high raises tomorrow’s limit, e.g. by $200.",
  intraday: "A new balance high raises the limit immediately, e.g. by $200.",
  fixed: "Your starting limit stays fixed, e.g. at $9,000.",
};
const moneyFields = [
  {
    key: "startingBalance",
    label: "Starting balance",
    help: "Your opening balance, e.g. $10,000.",
  },
  {
    key: "allowedLoss",
    label: "Allowed loss",
    help: "Your loss allowance, e.g. $1,000.",
  },
] as const;
export function RuleFields({
  values,
  parsed,
  onChange,
}: {
  values: RuleFieldsValue;
  parsed: ReturnType<typeof parseRuleInputs>;
  onChange: (value: RuleFieldsValue) => void;
}) {
  function change<K extends keyof RuleFieldsValue>(
    key: K,
    value: RuleFieldsValue[K],
  ) {
    onChange({ ...values, [key]: value });
  }
  const invalid = parsed.kind === "error" ? parsed.field : null;
  return (
    <section className="step-card rule-card" aria-labelledby="step-1">
      <StepHeading step={1} title="Choose rules">
        <SlidersHorizontal className="step-icon" aria-hidden="true" />
      </StepHeading>
      <div className="card-body rule-fields">
        <div className="field">
          <label htmlFor="rule-mode">Loss limit rule</label>
          <NativeSelect
            id="rule-mode"
            value={values.mode}
            onChange={(event) =>
              change("mode", event.target.value as LossLimitMode)
            }
            aria-describedby="rule-help"
          >
            <option value="end-of-day">Rises at day’s end</option>
            <option value="intraday">Rises at each new high</option>
            <option value="fixed">Stays fixed</option>
          </NativeSelect>
          <p className="helper" id="rule-help">
            {modeHelp[values.mode]}
          </p>
        </div>
        <div className="money-fields">
          {moneyFields.map(({ key, label, help }) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{label}</label>
              <div className="money-input">
                <span aria-hidden="true">$</span>
                <Input
                  id={key}
                  inputMode="decimal"
                  autoComplete="off"
                  value={values[key]}
                  onChange={(event) => change(key, event.target.value)}
                  aria-invalid={invalid === key}
                  aria-describedby={
                    invalid === key ? "rule-error" : `${key}-help`
                  }
                />
              </div>
              <p className="helper" id={`${key}-help`}>
                {help}
              </p>
            </div>
          ))}
        </div>
        {parsed.kind === "error" && (
          <p id="rule-error" className="field-error" role="alert">
            {parsed.message}
          </p>
        )}
        <Collapsible className="advanced">
          <div className="advanced-line">
            {values.mode === "end-of-day" && (
              <CollapsibleTrigger asChild>
                <Button className="advanced-button" variant="ghost">
                  Advanced <ChevronDown size={15} />
                </Button>
              </CollapsibleTrigger>
            )}
            {parsed.kind === "ready" && (
              <p className="starting-floor">
                Starting limit{" "}
                <b>{formatMoney(calculateStartingLossFloor(parsed.rules))}</b>
              </p>
            )}
          </div>
          {values.mode === "end-of-day" && (
            <CollapsibleContent>
              <div className="field day-start">
                <label htmlFor="day-start">
                  New trading day starts at (UTC)
                </label>
                <Input
                  id="day-start"
                  type="time"
                  value={values.dayEnd}
                  onChange={(e) => change("dayEnd", e.target.value)}
                  aria-describedby="day-help"
                  aria-invalid={invalid === "dayEnd"}
                />
                <p className="helper" id="day-help">
                  Use your account’s daily reset time, e.g. 17:00 UTC.
                </p>
              </div>
            </CollapsibleContent>
          )}
        </Collapsible>
      </div>
    </section>
  );
}
