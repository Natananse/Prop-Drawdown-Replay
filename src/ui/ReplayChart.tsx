import { useRef, useState } from "react";
import { Download, ImageDown } from "lucide-react";
import type { ReplayResult } from "../engine/replayTypes";
import { BalancePlot } from "./BalancePlot";
import { chartPointLimit } from "../lib/chartSeries";
import { exportReplayCsv } from "../lib/exportReplayCsv";
import { exportChartPng } from "../lib/exportChartPng";
import { Button } from "./components/button";
import { ReplayTable } from "./ReplayTable";
import "./chart.css";

export function ReplayChart({ result }: { result: ReplayResult }) {
  const plot = useRef<HTMLDivElement>(null);
  const [exportError, setExportError] = useState("");
  const [savingImage, setSavingImage] = useState(false);
  const { points, firstBreachIndex } = result;
  if (!points.length) return null;
  const hasBreach = firstBreachIndex !== null;

  async function download(kind: "csv" | "png") {
    setExportError("");
    const timer = window.setTimeout(() => setSavingImage(kind === "png"), 300);
    try {
      if (kind === "csv") {
        exportReplayCsv(result);
      } else {
        const svg = plot.current?.querySelector<SVGSVGElement>(
          "svg.recharts-surface",
        );
        if (!svg) throw new Error();
        await exportChartPng(svg);
      }
    } catch {
      setExportError(
        `The ${kind.toUpperCase()} could not be saved. Try downloading it again.`,
      );
    } finally {
      window.clearTimeout(timer);
      setSavingImage(false);
    }
  }

  return (
    <div className="replay-chart">
      <div className="chart-heading">
        <h3>Balance and loss limit</h3>
        <div className="chart-exports">
          <Button
            type="button"
            variant="ghost"
            onClick={() => void download("csv")}
            aria-label="Save numbers as CSV"
          >
            <Download size={15} /> CSV
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => void download("png")}
            aria-label="Save chart as PNG"
            disabled={savingImage}
          >
            <ImageDown size={15} /> {savingImage ? "Saving…" : "PNG"}
          </Button>
        </div>
      </div>
      {exportError && (
        <p className="chart-export-error" role="alert">
          {exportError}
        </p>
      )}
      <div className="chart-legend" aria-label="Chart legend">
        <span>
          <i className="balance-key" />
          Balance
        </span>
        <span>
          <i className="floor-key" />
          Loss limit
        </span>
        {hasBreach && (
          <span>
            <i className="breach-key" aria-hidden="true">
              ×
            </i>
            First breach
          </span>
        )}
      </div>
      <BalancePlot result={result} plotRef={plot} />
      {points.length > chartPointLimit && (
        <p className="chart-sample-note">
          The chart shows selected balances. View numbers for all{" "}
          {points.length.toLocaleString("en-US")} entries.
        </p>
      )}
      <ReplayTable result={result} />
    </div>
  );
}
