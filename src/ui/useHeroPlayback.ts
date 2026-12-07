import { useEffect, useRef, useState } from "react";

export type HeroVariant = "mobile" | "desktop";
type Playback = { variant: HeroVariant | null; active: boolean };
type Connection = EventTarget & {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
};

export function useHeroPlayback() {
  const hero = useRef<HTMLDivElement>(null);
  const [playback, setPlayback] = useState<Playback>({
    variant: null,
    active: false,
  });
  useEffect(() => {
    const element = hero.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const reducedData = matchMedia("(prefers-reduced-data: reduce)");
    const mobile = matchMedia("(max-width: 767.98px)");
    const connection = (navigator as Navigator & { connection?: Connection })
      .connection;
    const listeners = new AbortController();
    const { signal } = listeners;
    let inView = false;
    let idle = false;
    let idleTimer: number | undefined;
    let idleCallback: number | undefined;

    function update() {
      const downlink = connection?.downlink ?? 0;
      const restricted =
        reduced.matches ||
        reducedData.matches ||
        connection?.saveData ||
        (downlink > 0 && downlink < 1.5) ||
        ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
      const active = !restricted && idle && inView && !document.hidden;
      if (!active) element?.querySelector("video")?.pause();
      setPlayback((previous) => {
        const device: HeroVariant = mobile.matches ? "mobile" : "desktop";
        const variant = active ? device : restricted ? null : previous.variant;
        return previous.variant === variant && previous.active === active
          ? previous
          : { variant, active };
      });
    }
    function markIdle() {
      idle = true;
      update();
    }
    function afterLoad() {
      if (typeof window.requestIdleCallback === "function")
        idleCallback = window.requestIdleCallback(markIdle, { timeout: 1500 });
      else idleTimer = window.setTimeout(markIdle, 200);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true, signal });
    for (const query of [reduced, reducedData, mobile]) {
      query.addEventListener("change", update, { signal });
    }
    connection?.addEventListener("change", update, { signal });
    document.addEventListener("visibilitychange", update, { signal });
    return () => {
      listeners.abort();
      observer.disconnect();
      if (idleCallback !== undefined) window.cancelIdleCallback(idleCallback);
      window.clearTimeout(idleTimer);
    };
  }, []);
  return { hero, ...playback };
}
