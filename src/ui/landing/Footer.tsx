import { LockKeyhole } from "lucide-react";
import { Brand } from "../components/Brand";
import styles from "./Footer.module.scss";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.identity}>
          <Brand />
          <p>
            <LockKeyhole aria-hidden="true" /> Your data never leaves this
            device.
          </p>
        </div>
        <nav aria-label="Footer" className={styles.links}>
          <a href="/#tool">Replay tool</a>
          <a href="/#how-it-works">How it works</a>
          <a href="/pricing/">Pricing</a>
          <a href="/#faq">FAQ</a>
        </nav>
        <p className={styles.disclaimer}>
          Estimate only, not financial advice.
        </p>
      </div>
    </footer>
  );
}
