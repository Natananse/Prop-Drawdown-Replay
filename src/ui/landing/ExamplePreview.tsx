import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import {
  Activity,
  ChevronDown,
  Clock3,
  Pause,
  Play,
  StepBack,
  StepForward,
} from "lucide-react";
import { replayBalances } from "../../engine/replayBalances";
import type { LossLimitMode } from "../../engine/replayTypes";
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
  formatTime,
} from "../../lib/formatReplay";
import { BalancePlot } from "../BalancePlot";
import { ChartLegend } from "../ChartLegend";
import { RuleOptions } from "../RuleOptions";
import { ExampleSnapshot } from "./ExampleSnapshot";
import styles from "./ExamplePreview.module.scss";

function loadExamples() {
  const parsed = parseBalanceCsv(exampleBalanceCsv);
  const inputs = parseRuleInputs(exampleRuleInputs);
  if (parsed.kind !== "ready" || inputs.kind !== "ready")
    throw new Error("The built-in example could not be read.");

  const run = (mode: LossLimitMode) => {
    const rules = { ...inputs.rules, mode };
    const result = replayBalances(parsed.points, rules);
    // Stop on the same balance the full replay reports as its outcome.
    const end = result.firstBreachIndex ?? result.points.length - 1;
    return {
      result: { ...result, points: result.points.slice(0, end + 1) },
      end,
      rules,
    };
  };

  return {
    "end-of-day": run("end-of-day"),
    intraday: run("intraday"),
    fixed: run("fixed"),
  };
}

const examples = loadExamples();

export type ExamplePlayer = { playFromStart: () => void };

export function ExamplePreview({ ref }: { ref: Ref<ExamplePlayer> }) {
  const section = useRef<HTMLElement>(null);
  const [mode, setMode] = useState(exampleRuleInputs.mode);
  const { result, end, rules } = examples[mode];
  const [index, setIndex] = useState(end);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const point = result.points[index];
  const action = playing ? "Pause example" : "Play example";
  const Control = playing ? Pause : Play;

  useImperativeHandle(
    ref,
    () => ({
      playFromStart() {
        section.current?.focus({ preventScroll: true });
        section.current?.scrollIntoView({ block: "start" });
        setIndex(0);
        setPlaying(true);
      },
    }),
    [],
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === end) setPlaying(false);
    }, 600 / speed);
    return () => window.clearTimeout(timer);
  }, [index, playing, speed, end]);

  function seek(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  function changeMode(next: LossLimitMode) {
    const nextEnd = examples[next].end;
    // Compare outcomes at the end, or the same timestamp while inspecting a run.
    seek(index === end ? nextEnd : Math.min(index, nextEnd));
    setMode(next);
  }

  return (
    <section
      ref={section}
      id="example"
      tabIndex={-1}
      className={styles.window}
      aria-labelledby="example-heading"
    >
      <header className={styles.bar}>
        <h2 id="example-heading">
          <Activity aria-hidden="true" size={21} /> Example replay
        </h2>
        <span className={styles.dates}>
          {formatDate(result.points[0].time)} –{" "}
          {formatDate(result.points[end].time)} UTC
        </span>
        <RuleOptions compact value={mode} onChange={changeMode} />
      </header>
      <div className={styles.workspace}>
        <ExampleSnapshot point={point} rules={rules} />
        <div className={styles.plot} data-playing={playing && index > 0}>
          <div className={styles.plotTitle}>
            <h3>Balance history</h3>
            <ChartLegend />
          </div>
          <BalancePlot result={result} compact playhead={index} />
        </div>
      </div>
      <div className={styles.controls}>
        <time
          className={styles.time}
          dateTime={new Date(point.time).toISOString()}
        >
          <Clock3 aria-hidden="true" size={15} />
          <span>
            {formatDate(point.time)}
            <span className={styles.clock}>{formatTime(point.time)} UTC</span>
          </span>
        </time>
        <div className={styles.transport}>
          <button
            type="button"
            className={styles.step}
            aria-label="Previous balance"
            title="Previous balance"
            disabled={index === 0}
            onClick={() => seek(index - 1)}
          >
            <StepBack aria-hidden="true" size={17} fill="currentColor" />
          </button>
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
            <Control aria-hidden="true" size={15} fill="currentColor" />
          </button>
          <button
            type="button"
            className={styles.step}
            aria-label="Next balance"
            title="Next balance"
            disabled={index === end}
            onClick={() => seek(index + 1)}
          >
            <StepForward aria-hidden="true" size={17} fill="currentColor" />
          </button>
          <input
            type="range"
            className={styles.seek}
            min={0}
            max={end}
            value={index}
            aria-label="Example replay position"
            aria-valuetext={`${formatDateTime(point.time)} UTC, ${formatMoney(point.balanceCents)}`}
            style={{ backgroundSize: `${(100 * index) / end}% 4px, 100% 4px` }}
            onChange={(event) => seek(event.currentTarget.valueAsNumber)}
          />
          <span className={styles.count}>
            <b>{index + 1}</b> / {end + 1}
          </span>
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
      </div>
    </section>
  );
}
