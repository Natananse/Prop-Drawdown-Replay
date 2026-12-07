import { Download, Laptop, UserRoundCheck } from "lucide-react";
import styles from "./ProofRow.module.scss";

export function ProofRow() {
  return (
    <ul className={styles.proof} aria-label="Replay at a glance">
      <li>
        <Laptop aria-hidden="true" /> Runs on your device
      </li>
      <li>
        <UserRoundCheck aria-hidden="true" /> No signup
      </li>
      <li>
        <Download aria-hidden="true" /> CSV and PNG exports
      </li>
    </ul>
  );
}
