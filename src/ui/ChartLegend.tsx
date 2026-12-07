import styles from "./ChartLegend.module.scss";

export function ChartLegend() {
  return (
    <ul className={styles.legend} aria-label="Chart legend">
      <li>
        <span aria-hidden="true" className={styles.balance} />
        Balance
      </li>
      <li>
        <span aria-hidden="true" className={styles.limit} />
        Loss limit
      </li>
    </ul>
  );
}
