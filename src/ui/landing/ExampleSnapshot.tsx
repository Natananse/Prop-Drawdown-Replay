import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReplayPoint, ReplayRules } from "../../engine/replayTypes";
import { formatMoney } from "../../lib/formatReplay";
import styles from "./ExampleSnapshot.module.scss";

export function ExampleSnapshot({
  point,
  rules,
}: {
  point: ReplayPoint;
  rules: ReplayRules;
}) {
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
          <dt>Starting balance</dt>
          <dd>{formatMoney(rules.startingBalanceCents)}</dd>
        </div>
        <div>
          <dt>Allowed loss</dt>
          <dd>{formatMoney(rules.allowedLossCents)}</dd>
        </div>
        <div>
          <dt>Loss limit</dt>
          <dd>{formatMoney(point.floorCents)}</dd>
        </div>
        <div>
          <dt>{breached ? "Below limit" : "Remaining"}</dt>
          <dd>{formatMoney(Math.abs(difference))}</dd>
        </div>
      </dl>
    </div>
  );
}
