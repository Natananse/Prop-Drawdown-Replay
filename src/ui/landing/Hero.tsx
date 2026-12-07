import { ArrowRight, Play } from "lucide-react";
import { Button } from "../components/button";
import { HeroBackground } from "../HeroBackground/HeroBackground";
import styles from "./Hero.module.scss";

export function Hero({ onExample }: { onExample: () => void }) {
  return (
    <HeroBackground>
      <div className={styles.intro}>
        <span className={styles.badge}>
          <span aria-hidden="true" />
          Free - runs in your browser
        </span>
        <h1>
          See exactly when you
          <br />
          hit your <em>loss limit.</em>
        </h1>
        <p>
          Replay your account history to find the first balance at or below your
          limit.
        </p>
        <div className={styles.actions}>
          <Button asChild size="lg">
            <a href="#tool">
              Replay my account <ArrowRight aria-hidden="true" />
            </a>
          </Button>
          <Button onClick={onExample} variant="outline" size="lg">
            <Play aria-hidden="true" />
            Try example data
          </Button>
        </div>
      </div>
    </HeroBackground>
  );
}
