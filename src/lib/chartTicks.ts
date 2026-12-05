import type { ReplayPoint } from "../engine/replayTypes";
import { formatDate, formatMoney, formatTime } from "./formatReplay";

const day = 86_400_000;
const compactMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});
const monthAndYear = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatBalanceTick(cents: number) {
  return Math.abs(cents) >= 10_000_000
    ? compactMoney.format(cents / 100)
    : formatMoney(cents);
}

export function getTimeAxis(points: ReplayPoint[]) {
  const start = points[0].time;
  const end = points[points.length - 1].time;
  const oneTime = start === end;
  const sameDay = Math.floor(start / day) === Math.floor(end / day);
  const candidates = points.filter((point, index) => {
    if (index === 0) return true;
    const previous = points[index - 1].time;
    return sameDay
      ? point.time !== previous
      : Math.floor(point.time / day) !== Math.floor(previous / day);
  });
  const count = Math.min(candidates.length, 5);
  const timeTicks = Array.from(
    { length: count },
    (_, i) =>
      candidates[
        Math.round((i * (candidates.length - 1)) / Math.max(1, count - 1))
      ].time,
  );
  const timeFormatter =
    end - start > 365 * day
      ? monthAndYear.format
      : sameDay
        ? formatTime
        : formatDate;
  return {
    timeTicks,
    timeFormatter,
    timeDomain: oneTime ? [start - 60000, end + 60000] : [start, end],
    oneTime,
  };
}
