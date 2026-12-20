import styles from "./AtmosphereLayers.module.scss";

// Decorative candle positions, in local SVG coordinates.
const levels = [
  372, 380, 367, 353, 364, 318, 302, 325, 308, 286, 294, 265, 216, 228, 191,
  171, 225, 242, 254, 235, 267, 272, 293, 278, 312, 340, 335, 384, 365, 348,
  361, 347, 314, 329, 256, 229, 261, 196, 143, 165, 125, 74, 105, 90, 121, 159,
  146, 133, 63, 82, 44,
];

export function AtmosphereLayers() {
  return (
    <div className={styles.layers} aria-hidden="true">
      <div className={styles.grid} />
      <svg
        className={styles.candles}
        viewBox="0 0 1000 440"
        fill="currentColor"
      >
        {levels.slice(1).map((close, i) => {
          const open = levels[i];
          const y = Math.min(open, close);
          const height = Math.abs(open - close);
          return (
            <g
              key={i}
              transform={`translate(${10 + i * 20},${y})`}
              opacity={open > close ? 1 : 0.52}
            >
              <path
                d={`M0 -${8 + ((i * 13) % 22)} V${height + 6 + ((i * 19) % 18)}`}
                stroke="currentColor"
              />
              <rect x="-5" width="10" height={height} rx="1" />
            </g>
          );
        })}
      </svg>
      <img
        src="/media/bull.webp"
        className={styles.bull}
        alt=""
        width="1536"
        height="1024"
        fetchPriority="high"
      />
      <img
        src="/media/bear.webp"
        className={styles.bear}
        alt=""
        width="1536"
        height="1024"
        fetchPriority="low"
      />
    </div>
  );
}
