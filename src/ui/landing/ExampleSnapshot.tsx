import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReplayResult } from "../../engine/replayTypes";
import { formatDateTime, formatMoney } from "../../lib/formatReplay";
import styles from "./ExampleSnapshot.module.scss";

export function ExampleSnapshot({ result }: { result: ReplayResult }) {
  const breached = result.firstBreachIndex !== null;
  const point =
    result.points[result.firstBreachIndex ?? result.points.length - 1];
  const StatusIcon = breached ? CircleAlert : CircleCheck;
  return (
    <div className={styles.snapshot}>
      <span className={styles.metricLabel}>
        {breached ? "Balance at breach" : "Last balance"}
      </span>
      <strong className={styles.amount}>
        {formatMoney(point.balanceCents)}
      </strong>
      <span className={breached ? styles.status : styles.safe}>
        <StatusIcon aria-hidden="true" size={13} />
        {breached ? "Limit reached" : "Above limit"}
      </span>
      <dl className={styles.metrics}>
        <div>
          <dt>Loss limit</dt>
          <dd>{formatMoney(point.floorCents)}</dd>
        </div>
        <div>
          <dt>{breached ? "Below limit" : "Above limit"}</dt>
          <dd>
            {formatMoney(Math.abs(point.balanceCents - point.floorCents))}
          </dd>
        </div>
      </dl>
      <p className={styles.time}>{formatDateTime(point.time)} UTC</p>
    </div>
  );
}
