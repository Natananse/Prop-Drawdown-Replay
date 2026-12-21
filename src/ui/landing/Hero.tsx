import { ArrowRight, Play } from "lucide-react";
import { Button } from "../components/button";
import { HeroBackground } from "../HeroBackground/HeroBackground";
import { ProofRow } from "./ProofRow";
import styles from "./Hero.module.scss";

export function Hero({ onExample }: { onExample: () => void }) {
  return (
    <HeroBackground>
      <div className={styles.intro}>
        <span className={styles.eyebrow}>
          <span aria-hidden="true" />
          Prop firm simulator
        </span>
        <h1>
          Replay your <em>drawdown.</em>
        </h1>
        <p>
          See when your balance first hit your firm’s loss limit. Upload a CSV
          or paste your balance history to start.
        </p>
        <div className={styles.actions}>
          <Button asChild size="lg">
            <a href="#tool">
              Replay my account <ArrowRight aria-hidden="true" />
            </a>
          </Button>
          <Button onClick={onExample} variant="outline" size="lg">
            <Play aria-hidden="true" />
            Play example
          </Button>
        </div>
        <ProofRow />
      </div>
    </HeroBackground>
  );
}
