import { lazy, Suspense, useMemo, useRef, useState } from "react";
import { ArrowUp, ChartNoAxesCombined } from "lucide-react";
import { replayBalances } from "../engine/replayBalances";
import { exampleBalanceCsv, exampleRuleInputs } from "../lib/exampleBalanceCsv";
import type { ColumnMapping } from "../lib/parseBalanceCsv";
import { parseRuleInputs } from "../lib/parseRuleInputs";
import { BalanceInput } from "./BalanceInput";
import { ReplaySummary } from "./ReplaySummary";
import { ReplayTimeline } from "./ReplayTimeline";
import { RuleFields } from "./RuleFields";
import { RuleOptions } from "./RuleOptions";
import { StepHeading } from "./StepHeading";
import { useDelayedLoading, useParsedBalances } from "./useParsedBalances";
import styles from "./ReplayTool.module.scss";

const ReplayChart = lazy(() =>
  import("./ReplayChart").then((module) => ({ default: module.ReplayChart })),
);

export function ReplayTool({ exampleRequest }: { exampleRequest: number }) {
  return (
    <ToolSession key={exampleRequest} startWithExample={exampleRequest > 0} />
  );
}

function ToolSession({ startWithExample }: { startWithExample: boolean }) {
  const [rules, setRules] = useState(exampleRuleInputs);
  const [text, setText] = useState(startWithExample ? exampleBalanceCsv : "");
  const [source, setSource] = useState(startWithExample ? "Example data" : "");
  const [mapping, setMapping] = useState<Partial<ColumnMapping>>();
  const [fileError, setFileError] = useState("");
  const [reading, setReading] = useState(false);
  const generation = useRef(0);
  const data = useParsedBalances(text, mapping);
  const parsedRules = useMemo(() => parseRuleInputs(rules), [rules]);
  const busy = reading || !data;
  const delayed = useDelayedLoading(busy);
  const result = useMemo(
    () =>
      !busy &&
      !fileError &&
      data?.parsed.kind === "ready" &&
      parsedRules.kind === "ready"
        ? replayBalances(data.parsed.points, parsedRules.rules)
        : null,
    [data, parsedRules, busy, fileError],
  );

  function replaceData(value: string, name: string) {
    generation.current++;
    setReading(false);
    setFileError("");
    setMapping(undefined);
    setText(value);
    setSource(name);
  }

  async function openFile(file: File) {
    const ticket = ++generation.current;
    setFileError("");
    setReading(true);
    try {
      const value = await file.text();
      if (ticket === generation.current) replaceData(value, file.name);
    } catch {
      if (ticket !== generation.current) return;
      replaceData("", file.name);
      setFileError(
        "The file could not be opened. Choose it again or paste your balances.",
      );
    }
  }

  function resultPrompt() {
    if (fileError) return "Choose a file or paste your balances.";
    if (parsedRules.kind === "error") return "Check your rule settings.";
    if (busy) return "Reading your balances…";
    if (data?.parsed.kind === "mapping")
      return "Match the columns to see your result.";
    return text.trim()
      ? "Check your balance data in step 2."
      : "Add your balances to see your result.";
  }

  return (
    <section
      id="tool"
      tabIndex={-1}
      className={styles.tool}
      aria-labelledby="tool-title"
    >
      <div className={styles.intro}>
        <h2 id="tool-title">Replay your account</h2>
        <p>Choose your loss rule and add your balance history.</p>
      </div>
      <RuleFields values={rules} parsed={parsedRules} onChange={setRules} />
      <BalanceInput
        text={text}
        data={reading ? null : data}
        loading={delayed}
        source={source}
        fileError={fileError}
        resultReady={Boolean(result)}
        onFile={openFile}
        onText={(value) => replaceData(value, "")}
        onMapping={setMapping}
        onExample={() => replaceData(exampleBalanceCsv, "Example data")}
      />
      <section
        className={styles.step}
        id="result"
        tabIndex={-1}
        aria-labelledby="step-3"
      >
        <div className={styles.resultHeader}>
          <StepHeading step={3} title="Replay results" />
          {result && (
            <RuleOptions
              compact
              value={rules.mode}
              onChange={(mode) => setRules({ ...rules, mode })}
            />
          )}
        </div>
        {result ? (
          <div className={styles.result}>
            <ReplaySummary result={result} />
            <Suspense
              fallback={
                <p className={styles.pending} role="status">
                  Preparing your chart…
                </p>
              }
            >
              <ReplayChart result={result} />
            </Suspense>
            <ReplayTimeline result={result} />
            <a className={styles.edit} href="#tool">
              <ArrowUp aria-hidden="true" size={16} />
              Edit rules and balances
            </a>
          </div>
        ) : (
          <div className={styles.empty} role="status" aria-busy={busy}>
            <ChartNoAxesCombined aria-hidden="true" />
            <p id="summary-title" tabIndex={-1}>
              {resultPrompt()}
            </p>
          </div>
        )}
      </section>
    </section>
  );
}
