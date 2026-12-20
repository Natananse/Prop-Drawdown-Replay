import { useEffect, useState } from "react";
import { Activity, ChevronDown, Pause, Play } from "lucide-react";
import { replayBalances } from "../../engine/replayBalances";
import {
  exampleBalanceCsv,
  exampleRuleInputs,
} from "../../lib/exampleBalanceCsv";
import { parseRuleInputs } from "../../lib/parseRuleInputs";
import { parseBalanceCsv } from "../../lib/parseBalanceCsv";
import {
  formatDate,
  formatDateTime,
  formatMoney,
} from "../../lib/formatReplay";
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
const end = example.points.length - 1;
const last = example.points[end];

export function ExamplePreview() {
  const [index, setIndex] = useState(end);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const point = example.points[index];
  const action = playing ? "Pause example" : "Play example";
  const Control = playing ? Pause : Play;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === end) setPlaying(false);
    }, 600 / speed);
    return () => window.clearTimeout(timer);
  }, [index, playing, speed]);

  return (
    <section
      id="example"
      className={styles.window}
      aria-labelledby="example-heading"
    >
      <header className={styles.bar}>
        <h2 id="example-heading">
          <Activity aria-hidden="true" size={21} /> Example replay
        </h2>
        <span className={styles.dates}>
          {formatDate(first.time)} – {formatDate(last.time)} UTC
        </span>
        <div className={styles.transport}>
          <button
            type="button"
            className={styles.play}
            aria-label={action}
            title={action}
            onClick={() => {
              if (index === end) setIndex(0);
              setPlaying(!playing);
            }}
          >
            <Control aria-hidden="true" size={14} fill="currentColor" />
          </button>
          <input
            type="range"
            className={styles.seek}
            min={0}
            max={end}
            value={index}
            aria-label="Example replay position"
            aria-valuetext={`${formatDateTime(point.time)} UTC, ${formatMoney(point.balanceCents)}`}
            style={{ backgroundSize: `${(100 * index) / end}% 3px, 100% 3px` }}
            onChange={(event) => {
              setPlaying(false);
              setIndex(event.currentTarget.valueAsNumber);
            }}
          />
          <label className={styles.speed}>
            {speed}× <ChevronDown aria-hidden="true" size={13} />
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(event) => setSpeed(Number(event.currentTarget.value))}
            >
              {[0.5, 1, 1.5, 2].map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <div className={styles.workspace}>
        <ExampleSnapshot point={point} />
        <div className={styles.plot} data-playing={playing && index > 0}>
          <div className={styles.plotTitle}>
            <h3>Balance history</h3>
            <ChartLegend />
          </div>
          <BalancePlot result={example} compact playhead={index} />
        </div>
      </div>
    </section>
  );
}
