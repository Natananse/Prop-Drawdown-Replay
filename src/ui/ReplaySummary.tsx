import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReplayResult } from "../engine/replayTypes";
import { formatDateTime, formatMoney } from "../lib/formatReplay";
import styles from "./ReplaySummary.module.scss";

export function ReplaySummary({ result }: { result: ReplayResult }) {
  const breached = result.firstBreachIndex !== null;
  const point =
    result.points[result.firstBreachIndex ?? result.points.length - 1];
  const StateIcon = breached ? CircleAlert : CircleCheck;
  return (
    <div
      className={styles.summary}
      data-outcome={breached ? "breach" : "safe"}
      aria-live="polite"
      aria-atomic="true"
    >
      <h4 className={styles.outcome} id="summary-title" tabIndex={-1}>
        <StateIcon aria-hidden="true" />
        <span>
          {breached
            ? `You breached the ${formatMoney(point.floorCents)} limit on ${formatDateTime(point.time)} UTC.`
            : "Your recorded balances stayed above the loss limit."}
        </span>
      </h4>
      <dl className={styles.stats}>
        <div>
          <dt>{breached ? "Balance at breach" : "Last balance"}</dt>
          <dd>{formatMoney(point.balanceCents)}</dd>
        </div>
        <div>
          <dt>{breached ? "Loss limit at breach" : "Last loss limit"}</dt>
          <dd>{formatMoney(point.floorCents)}</dd>
        </div>
        <div>
          <dt>{breached ? "Amount below limit" : "Room above limit"}</dt>
          <dd>
            {formatMoney(Math.abs(point.balanceCents - point.floorCents))}
          </dd>
        </div>
      </dl>
    </div>
  );
}
