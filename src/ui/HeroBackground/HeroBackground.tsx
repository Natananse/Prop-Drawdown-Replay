import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "../components/button";
import { AtmosphereCanvas } from "./AtmosphereCanvas";
import { AtmosphereLayers } from "./AtmosphereLayers";
import styles from "./HeroBackground.module.scss";

export function HeroBackground({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [visible, setVisible] = useState(false);
  const running = motionAllowed && visible && !paused;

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
    <div ref={hero} className={styles.hero} data-running={running}>
      <div className={styles.scene} aria-hidden="true">
        <AtmosphereLayers motionAllowed={motionAllowed} />
        {motionAllowed && <AtmosphereCanvas hero={hero} running={running} />}
      </div>
      {children}
      {motionAllowed && (
        <Button
          type="button"
          variant="ghost"
          className={styles.motion}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          {paused ? "Play background" : "Pause background"}
        </Button>
      )}
    </div>
  );
}
