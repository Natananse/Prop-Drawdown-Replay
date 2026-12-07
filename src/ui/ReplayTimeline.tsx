import type { ReplayResult } from "../engine/replayTypes";
import { formatDateTime, formatMoney } from "../lib/formatReplay";
import styles from "./ReplayTimeline.module.scss";

export function ReplayTimeline({ result }: { result: ReplayResult }) {
  const { points, firstBreachIndex } = result;
  const endIndex = firstBreachIndex ?? points.length - 1;
  const end = points[endIndex];
  const first = points[0];
  const entries = [
    {
      point: first,
      description: `First balance recorded at ${formatMoney(first.balanceCents)}.`,
      breach: false,
    },
  ];
  // Show the most recent change that set the limit in force at the outcome.
  const limitChangeIndex = points.findIndex(
    (point) => point.floorCents === end.floorCents,
  );
  if (end.floorCents > result.startingFloorCents && limitChangeIndex >= 0) {
    entries.push({
      point: points[limitChangeIndex],
      description: `Loss limit rose to ${formatMoney(end.floorCents)}.`,
      breach: false,
    });
  }
  if (firstBreachIndex !== null) {
    entries.push({
      point: end,
      description: `First breach at ${formatMoney(end.balanceCents)}.`,
      breach: true,
    });
  } else if (endIndex > 0) {
    entries.push({
      point: end,
      description: `Last balance recorded at ${formatMoney(end.balanceCents)}.`,
      breach: false,
    });
  }
  return (
    <section className={styles.timeline} aria-labelledby="timeline-title">
      <h4 id="timeline-title">Replay timeline</h4>
      <ol>
        {entries.map(({ point, description, breach }) => (
          <li key={description} data-breach={breach}>
            <time dateTime={new Date(point.time).toISOString()}>
              {formatDateTime(point.time)} UTC
            </time>
            <span>{description}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
