import { useEffect, useRef, type RefObject } from "react";
import { createParticleField } from "./particleField";
import styles from "./AtmosphereCanvas.module.scss";

type Props = { running: boolean; hero: RefObject<HTMLDivElement | null> };
const frameInterval = 1000 / 30;

export function AtmosphereCanvas({ running, hero }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<ReturnType<typeof createParticleField> | null>(null);

  useEffect(() => {
    const element = canvas.current;
    const root = hero.current;
    const context = element?.getContext("2d");
    if (!root || !element || !context) return;

    const dust = createParticleField(element, context);
    field.current = dust;
    const size = new ResizeObserver(() => {
      dust.resize();
      dust.draw(0);
    });
    size.observe(element);
    const mouse = matchMedia(
      "(min-width: 768px) and (hover: hover) and (pointer: fine)",
    );
    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    root.addEventListener(
      "pointermove",
      (event) => {
        if (
          !mouse.matches ||
          navigator.maxTouchPoints ||
          event.pointerType !== "mouse"
        ) {
          dust.leave();
          return;
        }
        const rect = root.getBoundingClientRect();
        dust.point(event.clientX - rect.left, event.clientY - rect.top);
      },
      options,
    );
    root.addEventListener("pointerleave", dust.leave, options);
    root.addEventListener("pointercancel", dust.leave, options);
    mouse.addEventListener("change", dust.leave, options);
    return () => {
      listeners.abort();
      size.disconnect();
      field.current = null;
    };
  }, [hero]);

  useEffect(() => {
    const draw = field.current?.draw;
    if (!running || !draw) return;
    let lastPaint = 0;
    let nextPaint = 0;
    let request: number;
    const tick = (now: number) => {
      // Carry the fractional frame remainder across 60/120/144 Hz displays.
      if (now + 0.5 >= nextPaint) {
        draw(lastPaint ? Math.min(now - lastPaint, 100) / 1000 : 0);
        lastPaint = now;
        if (nextPaint === 0 || now - nextPaint >= frameInterval)
          nextPaint = now;
        nextPaint += frameInterval;
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [running]);

  return <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />;
}
