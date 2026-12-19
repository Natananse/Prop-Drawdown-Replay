import { useId, useState } from "react";
import styles from "./AtmosphereLayers.module.scss";
import floor from "./EmberGrid.module.scss";
import trace from "./PriceTrace.module.scss";

// Keep both endpoints inside the veil. Only the skyline changes each cycle.
const traces = [
  "M12 76 L62 73 83 61 110 65 142 57 168 63 200 52 233 58 272 46 300 49 348 37 381 43 406 40 446 50 471 44 509 55 545 47 573 52 614 39 638 43 667 34 690 41 723 38 758 50 785 45 820 56 851 48 875 53 914 42 951 45 978 33",
  "M12 54 L49 60 84 48 110 51 146 38 171 43 201 40 240 54 267 49 300 62 325 57 360 67 389 59 418 64 456 54 492 58 529 44 560 47 591 36 621 42 651 31 679 38 711 33 745 43 778 39 807 49 839 42 875 47 908 36 948 41 978 33",
  "M12 69 L54 64 93 72 123 62 154 65 189 54 225 59 253 48 287 55 321 43 354 50 386 36 415 42 450 32 484 38 513 35 546 48 582 42 615 53 644 47 680 60 712 51 747 56 779 45 811 48 842 39 870 44 908 33 943 39 978 33",
];

function PriceTrace() {
  const [shape, setShape] = useState(0);
  const pathId = useId();
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-atmosphere="chart"
      className={trace.chart}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
      >
        <g
          className={trace.ink}
          onAnimationIteration={() => setShape((n) => (n + 1) % traces.length)}
        >
          <path
            className={trace.line}
            id={pathId}
            d={traces[shape]}
            pathLength="1"
          />
          <use className={trace.halo} href={`#${pathId}`} />
        </g>
      </svg>
      <circle className={trace.tip} cx="97.8%" cy="33%" r="2" />
    </svg>
  );
}

export function AtmosphereLayers({
  motionAllowed,
}: {
  motionAllowed: boolean;
}) {
  return (
    <div className={styles.layers} aria-hidden="true">
      <div className={styles.ember} data-atmosphere="ember" />
      <div className={styles.cinder} data-atmosphere="cinder" />
      <div className={floor.floor}>
        <div className={floor.plane}>
          <div className={floor.grid} data-atmosphere="grid" />
        </div>
      </div>
      {motionAllowed && <PriceTrace />}
      <div className={styles.veil} data-atmosphere="veil" />
    </div>
  );
}
