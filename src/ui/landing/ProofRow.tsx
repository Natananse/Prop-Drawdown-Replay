import { LockKeyhole, UserRoundCheck, Zap } from "lucide-react";
import styles from "./ProofRow.module.scss";

export function ProofRow() {
  return (
    <ul className={styles.proof} aria-label="Replay at a glance">
      <li>
        <LockKeyhole aria-hidden="true" /> Runs locally
      </li>
      <li>
        <UserRoundCheck aria-hidden="true" /> No sign-up
      </li>
      <li>
        <Zap aria-hidden="true" /> Free to use
      </li>
    </ul>
  );
}
