import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from "react";
import type { ReplayResult } from "../engine/replayTypes";
import { formatDateTime, formatMoney } from "../lib/formatReplay";
import { sampleReplayPoints } from "../lib/chartSeries";
import { chartLayout } from "../lib/chartLayout";
import styles from "./BalancePlot.module.scss";

type Props = {
  result: ReplayResult;
  plotRef?: Ref<SVGSVGElement>;
  compact?: boolean;
};

export function BalancePlot({ result, plotRef, compact = false }: Props) {
  // Both callers guarantee a nonempty result when mounting a plot.
  const frame = useRef<HTMLDivElement>(null);
  const fillId = useId();
  const [size, setSize] = useState({ width: 600, height: 320 });
  const [selected, setSelected] = useState<number | null>(null);
  const points = useMemo(() => sampleReplayPoints(result), [result]);
  const layout = useMemo(
    () => chartLayout(points, size.width, size.height),
    [points, size],
  );
  const { left, right, top, bottom } = layout;
  const breach =
    result.firstBreachIndex === null
      ? null
      : result.points[result.firstBreachIndex];
  const currentIndex = Math.min(selected ?? 0, points.length - 1);
  const point = points[currentIndex];
  const inspected = layout.positions[currentIndex];
  const inspection = `${formatDateTime(point.time)} UTC. Balance ${formatMoney(point.balanceCents)}. Loss limit ${formatMoney(point.floorCents)}.`;

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width && height)
        setSize((old) =>
          old.width === width && old.height === height
            ? old
            : { width, height },
        );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function inspectPointer(event: PointerEvent<HTMLDivElement>) {
    const px = event.clientX - event.currentTarget.getBoundingClientRect().left;
    let nearest = 0;
    for (let i = 1; i < layout.positions.length; i++) {
      if (
        Math.abs(layout.positions[i].x - px) <
        Math.abs(layout.positions[nearest].x - px)
      )
        nearest = i;
    }
    setSelected(nearest);
  }

  function inspectKey(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case "Home":
        setSelected(0);
        break;
      case "End":
        setSelected(points.length - 1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        setSelected(Math.max(0, currentIndex - 1));
        break;
      case "ArrowRight":
      case "ArrowUp":
        setSelected(Math.min(points.length - 1, currentIndex + 1));
        break;
      case "Escape":
        setSelected(null);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  const breachX = breach ? layout.x(breach.time) : 0;
  const breachY = breach ? layout.y(breach.balanceCents) : 0;
  const labelWidth = 88;
  const labelHeight = 22;
  const labelX = Math.max(
    left,
    Math.min(
      right - labelWidth,
      breachX > (left + right) / 2 ? breachX - labelWidth - 9 : breachX + 9,
    ),
  );
  // Include the gap below the plot, stopping before the date labels.
  const markerGap = 7;
  const axisTop = size.height - 18;
  const labelY =
    breachY + markerGap + labelHeight <= axisTop
      ? breachY + markerGap
      : breachY - labelHeight - markerGap;

  return (
    <div
      ref={frame}
      className={compact ? styles.compact : styles.frame}
      tabIndex={0}
      role="slider"
      aria-label="Inspect balance and loss limit"
      aria-valuemin={1}
      aria-valuemax={points.length}
      aria-valuenow={currentIndex + 1}
      aria-valuetext={inspection}
      aria-description="The shaded area is above the loss limit. Use the arrow keys to move between plotted entries."
      onKeyDown={inspectKey}
      onFocus={() => setSelected((i) => i ?? 0)}
      onBlur={() => setSelected(null)}
      onPointerMove={inspectPointer}
      onPointerDown={inspectPointer}
      onPointerLeave={() => setSelected(null)}
    >
      <svg
        ref={plotRef}
        className={styles.surface}
        aria-hidden="true"
        viewBox={`0 0 ${size.width} ${size.height}`}
      >
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.tintTop} />
            <stop offset="1" className={styles.tintBottom} />
          </linearGradient>
        </defs>
        <path d={layout.safeZone} fill={`url(#${fillId})`} />
        {layout.moneyLabels.map((tick) => (
          <g key={tick.y}>
            <line
              className={styles.grid}
              x1={left}
              x2={right}
              y1={tick.y}
              y2={tick.y}
            />
            <text
              className={styles.tick}
              x={size.width - 4}
              y={tick.y}
              textAnchor="end"
              dominantBaseline="middle"
            >
              {tick.label}
            </text>
          </g>
        ))}
        {layout.axisLabels.map((tick) => (
          <text
            key={tick.time}
            className={styles.tick}
            x={tick.center}
            y={size.height - 4}
            textAnchor="middle"
          >
            {tick.label}
          </text>
        ))}
        <path className={styles.limit} d={layout.floorLine} />
        <path className={styles.balance} d={layout.balanceLine} />
        {layout.oneTime &&
          layout.positions.map((p, i) => (
            <g key={i}>
              <circle
                className={styles.floorDot}
                cx={p.x}
                cy={p.floorY}
                r="3"
              />
              <circle className={styles.dot} cx={p.x} cy={p.balanceY} r="3" />
            </g>
          ))}
        {breach && (
          <g data-breach-marker="">
            <circle className={styles.marker} cx={breachX} cy={breachY} r="7" />
            <path
              className={styles.cross}
              d="M-2,-2 L2,2 M2,-2 L-2,2"
              transform={`translate(${breachX},${breachY})`}
            />
            <rect
              className={styles.callout}
              x={labelX}
              y={labelY}
              width={labelWidth}
              height={labelHeight}
              rx="6"
            />
            <text
              className={styles.label}
              textAnchor="middle"
              dominantBaseline="central"
              x={labelX + labelWidth / 2}
              y={labelY + labelHeight / 2}
            >
              First breach
            </text>
          </g>
        )}
        {selected !== null && (
          <g data-inspection="">
            <line
              className={styles.guide}
              x1={inspected.x}
              x2={inspected.x}
              y1={top}
              y2={bottom}
            />
            <circle
              className={styles.dot}
              cx={inspected.x}
              cy={inspected.balanceY}
              r="4"
            />
          </g>
        )}
      </svg>
      {selected !== null && (
        <div
          aria-hidden="true"
          className={
            inspected.x < (left + right) / 2
              ? styles.tooltipRight
              : styles.tooltip
          }
        >
          <b>{formatDateTime(point.time)} UTC</b>
          <span>
            Balance <strong>{formatMoney(point.balanceCents)}</strong>
          </span>
          <span>
            Loss limit <strong>{formatMoney(point.floorCents)}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
