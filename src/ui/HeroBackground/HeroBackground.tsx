import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, TrendingDown, TrendingUp } from "lucide-react";
import { AtmosphereCanvas } from "./AtmosphereCanvas";
import { AtmosphereLayers } from "./AtmosphereLayers";
import styles from "./HeroBackground.module.scss";

export function HeroBackground({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLDivElement>(null);
  const [market, setMarket] = useState<"bull" | "bear">("bull");
  const [paused, setPaused] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const running = motionAllowed && visible && !paused;
  const motionLabel = paused ? "Play background" : "Pause background";

  useEffect(() => {
    const element = hero.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setMotionAllowed(!preference.matches);
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateVisibility();
    });

    updatePreference();
    observer.observe(element);
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return (
    <div
      ref={hero}
      className={styles.hero}
      data-market={market}
      data-running={running}
    >
      <div className={styles.content}>
        {children}
        <div className={styles.visual}>
          <AtmosphereLayers />
          <div className={styles.controls}>
            <div
              role="group"
              aria-label="Choose artwork"
              className={styles.switcher}
            >
              <button
                type="button"
                aria-pressed={market === "bull"}
                onClick={() => setMarket("bull")}
              >
                <TrendingUp aria-hidden="true" /> Bull
              </button>
              <button
                type="button"
                aria-pressed={market === "bear"}
                onClick={() => setMarket("bear")}
              >
                <TrendingDown aria-hidden="true" /> Bear
              </button>
            </div>
            {motionAllowed && (
              <button
                type="button"
                className={styles.motion}
                title={motionLabel}
                aria-label={motionLabel}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? (
                  <Play aria-hidden="true" />
                ) : (
                  <Pause aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
      {motionAllowed && (
        <AtmosphereCanvas key={market} hero={hero} running={running} />
      )}
    </div>
  );
}
