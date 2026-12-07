import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { replayBalances } from "../../engine/replayBalances";
import {
  exampleBalanceCsv,
  exampleRuleInputs,
} from "../../lib/exampleBalanceCsv";
import { parseRuleInputs } from "../../lib/parseRuleInputs";
import { parseBalanceCsv } from "../../lib/parseBalanceCsv";
import { formatDate } from "../../lib/formatReplay";
import { BalancePlot } from "../BalancePlot";
import { ChartLegend } from "../ChartLegend";
import { ExampleSnapshot } from "./ExampleSnapshot";
import styles from "./ExamplePreview.module.scss";

function replayExample() {
  const parsed = parseBalanceCsv(exampleBalanceCsv);
  const rules = parseRuleInputs(exampleRuleInputs);
  if (parsed.kind !== "ready" || rules.kind !== "ready")
    throw new Error("The built-in example could not be read.");
  return replayBalances(parsed.points, rules.rules);
}
const example = replayExample();
const first = example.points[0];
const last = example.points[example.points.length - 1];
export function ExamplePreview() {
  return (
    <section className={styles.window} aria-labelledby="example-heading">
      <header className={styles.bar}>
        <h2 id="example-heading">
          <ChartNoAxesColumnIncreasing aria-hidden="true" size={18} /> Example
          replay
        </h2>
        <span>
          {formatDate(first.time)} – {formatDate(last.time)} · UTC
        </span>
      </header>
      <div className={styles.workspace}>
        <ExampleSnapshot result={example} />
        <div className={styles.plot}>
          <div className={styles.plotTitle}>
            <h3>Balance history</h3>
            <ChartLegend />
          </div>
          <BalancePlot result={example} compact />
        </div>
      </div>
    </section>
  );
}
