import type { ReplayPoint } from "../engine/replayTypes";
import { formatBalanceTick, getTimeAxis } from "./chartTicks";
import { formatMoney } from "./formatReplay";

// The SVG uses CSS pixels so labels stay legible when the plot resizes.
const unit = 4;
const inset = unit * 2;
const labelHeight = unit * 3;
const bottomGutter = unit * 7;

function moneyTicks(points: ReplayPoint[]) {
  let low = Infinity;
  let high = -Infinity;
  for (const point of points) {
    low = Math.min(low, point.balanceCents, point.floorCents);
    high = Math.max(high, point.balanceCents, point.floorCents);
  }
  if (low === high) {
    const padding = Math.max(2, Math.round(Math.abs(low) * 0.02));
    low -= padding;
    high += padding;
  }

  const targetStep = (high - low) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(targetStep));
  const multiplier =
    [1, 2, 2.5, 5, 10].find((n) => n * magnitude >= targetStep) ?? 10;
  const step = Math.max(1, Math.ceil(multiplier * magnitude));
  const first = Math.floor(low / step) * step;
  const count = Math.ceil((high - first) / step) + 1;
  return Array.from({ length: count }, (_, index) => first + index * step);
}

export function chartLayout(
  points: ReplayPoint[],
  width: number,
  height: number,
) {
  const ticks = moneyTicks(points);
  const compactLabels = ticks.map(formatBalanceTick);
  const labels =
    new Set(compactLabels).size === ticks.length
      ? compactLabels
      : ticks.map(formatMoney);
  const labelWidth = Math.ceil(
    Math.max(...labels.map((s) => s.length)) * labelHeight * 0.67,
  );
  const left = inset;
  const right = Math.max(left + 1, width - labelWidth - inset * 2);
  const top = inset + labelHeight / 2;
  const bottom = Math.max(top + 1, height - bottomGutter);
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  const {
    timeDomain: [start, end],
    timeTicks,
    timeFormatter,
    oneTime,
  } = getTimeAxis(points);
  const x = (time: number) =>
    left + ((time - start) / (end - start)) * (right - left);
  const y = (value: number) =>
    bottom - ((value - min) / (max - min)) * (bottom - top);

  const positions = points.map((point) => ({
    x: x(point.time),
    balanceY: y(point.balanceCents),
    floorY: y(point.floorCents),
  }));
  const balanceLine = positions
    .map((p, i) => `${i ? "L" : "M"}${p.x},${p.balanceY}`)
    .join(" ");
  const floorLine = positions
    .map((p, i) => (i === 0 ? `M${p.x},${p.floorY}` : `H${p.x}V${p.floorY}`))
    .join(" ");
  const firstX = positions[0].x;
  const safeZone = `${floorLine} V${top} H${firstX} Z`;
  const axisLabels = [];
  let previousRight = -Infinity;
  for (const time of timeTicks) {
    const label = timeFormatter(time);
    const labelWidth = label.length * labelHeight * 0.62;
    const center = Math.min(
      right - labelWidth / 2,
      Math.max(left + labelWidth / 2, x(time)),
    );
    if (center - labelWidth / 2 >= previousRight + inset) {
      axisLabels.push({ time, label, center });
      previousRight = center + labelWidth / 2;
    }
  }
  return {
    positions,
    balanceLine,
    floorLine,
    safeZone,
    left,
    right,
    top,
    bottom,
    x,
    y,
    oneTime,
    axisLabels,
    moneyLabels: ticks.map((v, index) => ({ label: labels[index], y: y(v) })),
  };
}
