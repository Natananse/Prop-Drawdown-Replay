import type { ReplayResult } from "../engine/replayTypes";
import { saveDownload } from "./saveDownload";

export function createReplayCsv(result: ReplayResult): string {
  const rows = result.points.map((point, index) => {
    const status =
      index === result.firstBreachIndex
        ? "First breach"
        : point.balanceCents <= point.floorCents
          ? "At or below limit"
          : "Above limit";
    return [
      new Date(point.time).toISOString(),
      (point.balanceCents / 100).toFixed(2),
      (point.floorCents / 100).toFixed(2),
      status,
    ].join(",");
  });
  return ["Date and time,Balance,Loss limit,Status", ...rows].join("\r\n");
}

export function exportReplayCsv(result: ReplayResult): void {
  const csv = createReplayCsv(result);
  saveDownload(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
    "loss-limit-replay.csv",
  );
}
