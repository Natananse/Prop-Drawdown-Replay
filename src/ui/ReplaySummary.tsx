import { CircleAlert, CircleCheck, ScanLine } from "lucide-react";
import type { ReplayResult } from "../engine/replayTypes";
import { formatDateTime, formatMoney } from "../lib/formatReplay";
import { ReplayTrace } from "./ReplayTrace";

export function ReplaySummary({
  result,
  example,
  prompt,
}: {
  result: ReplayResult | null;
  example: boolean;
  prompt: string;
}) {
  const breached = result ? result.firstBreachIndex !== null : false;
  const index = result
    ? (result.firstBreachIndex ?? result.points.length - 1)
    : 0;
  const point = result?.points[index];
  const Icon = breached ? CircleAlert : result ? CircleCheck : ScanLine;
  return (
    <section
      className="summary"
      aria-labelledby="summary-title"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="summary-top">
        <div className="summary-text">
          <div className="result-kicker">
            <span className={`result-icon ${breached ? "breached" : ""}`}>
              <Icon size={17} />
            </span>
            {example ? "Example result" : "Replay result"}
          </div>
          <h2 id="summary-title" tabIndex={-1}>
            {point && result ? (
              breached ? (
                <>
                  You breached the {formatMoney(point.floorCents)} limit on{" "}
                  <strong>{formatDateTime(point.time)} UTC</strong>.
                </>
              ) : (
                <>Your recorded balances stayed above the loss limit.</>
              )
            ) : (
              prompt
            )}
          </h2>
        </div>
        {point && result && (
          <ReplayTrace
            points={result.points}
            lastIndex={index}
            breached={breached}
          />
        )}
      </div>
      <dl className="result-values">
        <div>
          <dt>{breached ? "Balance at breach" : "Last balance"}</dt>
          <dd>{point ? formatMoney(point.balanceCents) : "—"}</dd>
        </div>
        <div>
          <dt>{breached ? "Loss limit at breach" : "Last loss limit"}</dt>
          <dd>{point ? formatMoney(point.floorCents) : "—"}</dd>
        </div>
        <div>
          <dt>{breached ? "Amount below limit" : "Room above limit"}</dt>
          <dd className={breached ? "shortfall" : "cushion"}>
            {point
              ? formatMoney(Math.abs(point.balanceCents - point.floorCents))
              : "—"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
