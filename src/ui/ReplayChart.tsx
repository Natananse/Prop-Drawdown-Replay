import { useRef, useState } from "react";
import { Download, ImageDown } from "lucide-react";
import type { ReplayResult } from "../engine/replayTypes";
import { BalancePlot } from "./BalancePlot";
import { ChartLegend } from "./ChartLegend";
import { chartPointLimit } from "../lib/chartSeries";
import { exportReplayCsv } from "../lib/exportReplayCsv";
import { exportChartPng } from "../lib/exportChartPng";
import { Button } from "./components/button";
import { ReplayTable } from "./ReplayTable";
import styles from "./ReplayChart.module.scss";

export function ReplayChart({ result }: { result: ReplayResult }) {
  const plot = useRef<SVGSVGElement>(null);
  const [exportError, setExportError] = useState("");
  const [savingImage, setSavingImage] = useState(false);
  if (!result.points.length) return null;

  async function download(kind: "csv" | "png") {
    setExportError("");
    try {
      if (kind === "csv") {
        exportReplayCsv(result);
      } else if (plot.current) {
        setSavingImage(true);
        await exportChartPng(plot.current);
      }
    } catch {
      setExportError(
        `The ${kind.toUpperCase()} could not be saved. Try downloading it again.`,
      );
    } finally {
      if (kind === "png") setSavingImage(false);
    }
  }

  return (
    <div className={styles.chart}>
      <div className={styles.header}>
        <h4>Balance history</h4>
        <div className={styles.exports}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void download("csv")}
            aria-label="Save numbers as CSV"
          >
            <Download size={16} aria-hidden="true" /> CSV
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void download("png")}
            aria-label="Save chart as PNG"
            disabled={savingImage}
          >
            <ImageDown size={16} aria-hidden="true" />{" "}
            {savingImage ? "Saving…" : "PNG"}
          </Button>
        </div>
      </div>
      {exportError && (
        <p className={styles.error} role="alert">
          {exportError}
        </p>
      )}
      <ChartLegend />
      <BalancePlot result={result} plotRef={plot} />
      {result.points.length > chartPointLimit && (
        <p className={styles.note}>
          The chart shows selected balances. View numbers for all{" "}
          {result.points.length.toLocaleString("en-US")} entries.
        </p>
      )}
      <ReplayTable result={result} />
    </div>
  );
}
