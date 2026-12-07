import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ChartNoAxesCombined, FileText, FlaskConical } from "lucide-react";
import { replayBalances } from "../engine/replayBalances";
import { exampleBalanceCsv } from "../lib/exampleBalanceCsv";
import { parseRuleInputs } from "../lib/parseRuleInputs";
import type { ColumnMapping } from "../lib/parseBalanceCsv";
import { BalanceInput } from "./BalanceInput";
import { Header } from "./Header";
import { HeroBackground } from "./HeroBackground";
import { ReplaySummary } from "./ReplaySummary";
import { RuleFields } from "./RuleFields";
import { StepHeading } from "./StepHeading";
import { useDelayedLoading, useParsedBalances } from "./useParsedBalances";

const ReplayChart = lazy(() =>
  import("./ReplayChart").then((module) => ({ default: module.ReplayChart })),
);
const exampleRules: Parameters<typeof parseRuleInputs>[0] = {
  mode: "end-of-day",
  startingBalance: "10,000",
  allowedLoss: "1,000",
  dayEnd: "00:00",
};
function ChartLoading() {
  const show = useDelayedLoading(true);
  return (
    <div className="reserved-chart" aria-busy="true" role="status">
      {show ? "Preparing your chart…" : null}
    </div>
  );
}
export function ReplayScreen() {
  const chartPanel = useRef<HTMLElement>(null);
  const [chartRequested, setChartRequested] = useState(false);
  useEffect(() => {
    const panel = chartPanel.current;
    if (!panel || chartRequested) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setChartRequested(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setChartRequested(true);
      },
      { rootMargin: "100px 0px" },
    );
    observer.observe(panel);
    return () => observer.disconnect();
  }, [chartRequested]);
  const [rules, setRules] = useState(exampleRules);
  const [text, setText] = useState(exampleBalanceCsv);
  const [source, setSource] = useState("Example data");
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
  function showExample() {
    setRules(exampleRules);
    replaceData(exampleBalanceCsv, "Example data");
  }
  const example = source === "Example data" && text === exampleBalanceCsv;
  const SourceIcon = example ? FlaskConical : FileText;
  function replayPrompt() {
    if (fileError) return "Choose a file or paste your balances.";
    if (parsedRules.kind === "error") return "Check your rule settings.";
    if (busy) return delayed ? "Reading your balances…" : "";
    if (data?.parsed.kind === "mapping")
      return "Match the columns to see your result.";
    return text.trim()
      ? "Check your balance data in step 2."
      : "Add your balances to see your result.";
  }
  const prompt = replayPrompt();

  return (
    <>
      <Header />
      <main>
        <HeroBackground>
          <div className="page-heading">
            <div>
              <h1>Drawdown replay</h1>
              <p>See when your account reached its loss limit.</p>
            </div>
            <span className="source-tag" title={source}>
              <SourceIcon size={14} />
              <span>{source}</span>
            </span>
          </div>
        </HeroBackground>
        <div className="page-width main">
          <ReplaySummary result={result} example={example} prompt={prompt} />
          <div className="steps-grid">
            <RuleFields
              values={rules}
              parsed={parsedRules}
              onChange={setRules}
            />
            <BalanceInput
              text={text}
              data={data}
              loading={delayed}
              fileError={fileError}
              onFile={openFile}
              onText={(value) => replaceData(value, "Your data")}
              onMapping={setMapping}
              onExample={showExample}
            />
          </div>
          <section
            ref={chartPanel}
            className="step-card results-card"
            aria-labelledby="step-3"
            tabIndex={chartRequested ? -1 : 0}
            onFocus={() => setChartRequested(true)}
          >
            <StepHeading step={3} title="See what happened">
              <ChartNoAxesCombined className="step-icon" aria-hidden="true" />
            </StepHeading>
            <div className="card-body results-body">
              {!chartRequested && result ? (
                <div className="reserved-chart" />
              ) : result ? (
                <Suspense fallback={<ChartLoading />}>
                  <ReplayChart result={result} />
                </Suspense>
              ) : (
                <p className="empty-chart">{prompt}</p>
              )}
            </div>
          </section>
          <p className="replay-note">
            The replay checks recorded balances in UTC. A day closes at its last
            entry. Touching the loss limit counts as a breach.
          </p>
        </div>
      </main>
    </>
  );
}
