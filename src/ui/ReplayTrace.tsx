import type { ReplayPoint } from "../engine/replayTypes";

export function ReplayTrace({
  points,
  lastIndex,
  breached,
}: {
  points: ReplayPoint[];
  lastIndex: number;
  breached: boolean;
}) {
  const count = Math.min(lastIndex + 1, 70);
  const samples = Array.from(
    { length: count },
    (_, i) => points[Math.round((i * lastIndex) / Math.max(1, count - 1))],
  );
  const values = samples.map((point) => point.balanceCents);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const duration = samples[count - 1].time - samples[0].time;
  const coordinates = samples.map((point, i) => {
    const fraction = duration
      ? (point.time - samples[0].time) / duration
      : i / Math.max(count - 1, 1);
    return [
      6 + fraction * 226,
      high === low
        ? 39
        : 13 + (1 - (point.balanceCents - low) / (high - low)) * 58,
    ];
  });
  const last = coordinates[count - 1];
  const path = coordinates
    .map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`)
    .join(" ");
  return (
    <svg
      aria-hidden="true"
      className="summary-trace"
      viewBox="0 0 246 89"
      fill="none"
    >
      <defs>
        <linearGradient id="trace-shading" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#89e4c0" stopOpacity=".20" />
          <stop offset="1" stopColor="#89e4c0" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="trace-grid"
          width="29"
          height="21"
          patternUnits="userSpaceOnUse"
        >
          <path d="M29 0H0V21" stroke="#b4e1cf" strokeOpacity=".14" />
        </pattern>
      </defs>
      <rect width="246" height="89" fill="url(#trace-grid)" />
      <path d={`${path} L${last[0]},88 L6,88 Z`} fill="url(#trace-shading)" />
      <path
        d={path}
        stroke="#9ee6c6"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx={last[0]}
        cy={last[1]}
        r="8"
        fill={breached ? "#ffb39b" : "#9ee6c6"}
        opacity=".15"
      />
      <circle
        cx={last[0]}
        cy={last[1]}
        r="3.8"
        fill={breached ? "#ffb39b" : "#9ee6c6"}
        stroke="#193d33"
        strokeWidth="1.5"
      />
    </svg>
  );
}
