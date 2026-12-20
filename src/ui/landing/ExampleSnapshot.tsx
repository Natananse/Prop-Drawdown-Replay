import { CircleAlert, CircleCheck, Clock3 } from "lucide-react";
import type { ReplayPoint } from "../../engine/replayTypes";
import { formatDateTime, formatMoney } from "../../lib/formatReplay";
import styles from "./ExampleSnapshot.module.scss";

export function ExampleSnapshot({ point }: { point: ReplayPoint }) {
  const difference = point.balanceCents - point.floorCents;
  const breached = difference <= 0;
  const StatusIcon = breached ? CircleAlert : CircleCheck;
  return (
    <div className={styles.snapshot} data-breached={breached}>
      <span className={styles.metricLabel}>
        {breached ? "Balance at breach" : "Account balance"}
      </span>
      <strong className={styles.amount}>
        {formatMoney(point.balanceCents)}
      </strong>
      <span className={styles.status} role="status">
        <StatusIcon aria-hidden="true" size={14} />
        {breached ? "Limit breached" : "Above limit"}
      </span>
      <dl className={styles.metrics}>
        <div>
          <dt>Loss limit</dt>
          <dd>{formatMoney(point.floorCents)}</dd>
        </div>
        <div>
          <dt>{breached ? "Below limit" : "Remaining"}</dt>
          <dd>{formatMoney(Math.abs(difference))}</dd>
        </div>
      </dl>
      <p className={styles.time}>
        <Clock3 aria-hidden="true" size={14} />
        {formatDateTime(point.time)} UTC
      </p>
    </div>
  );
}
