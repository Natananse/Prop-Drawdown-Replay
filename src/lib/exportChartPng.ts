import { chartImage } from "./chartImage";
import { saveDownload } from "./saveDownload";

function chartBackground(svg: SVGSVGElement): string {
  let element = svg.parentElement;
  while (element) {
    const color = getComputedStyle(element).backgroundColor;
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)")
      return color;
    element = element.parentElement;
  }
  return "white";
}

function drawLegend(
  context: CanvasRenderingContext2D,
  y: number,
  style: CSSStyleDeclaration,
  hasBreach: boolean,
) {
  let x = 24;
  const items = [
    { label: "Balance", color: "--chart-balance" },
    { label: "Loss limit", color: "--chart-floor" },
  ];
  if (hasBreach) items.push({ label: "First breach", color: "--chart-breach" });
  context.font = "14px system-ui, sans-serif";
  context.textBaseline = "middle";
  items.forEach(({ label, color }, index) => {
    context.strokeStyle = style.getPropertyValue(color).trim() || style.color;
    context.lineWidth = 2;
    context.setLineDash(index === 1 ? [6, 5] : []);
    context.beginPath();
    if (index === 2) {
      context.arc(x + 11, y, 7, 0, Math.PI * 2);
      context.fillStyle = context.strokeStyle;
      context.fill();
      context.beginPath();
      context.strokeStyle = "white";
      context.moveTo(x + 8, y - 3);
      context.lineTo(x + 14, y + 3);
      context.moveTo(x + 14, y - 3);
      context.lineTo(x + 8, y + 3);
    } else {
      context.moveTo(x, y);
      context.lineTo(x + 22, y);
    }
    context.stroke();
    context.fillStyle = style.color;
    context.fillText(label, x + 29, y);
    x += context.measureText(label).width + 55;
  });
}

export async function exportChartPng(
  svg: SVGSVGElement,
  title = "Loss limit replay",
): Promise<void> {
  const bounds = svg.getBoundingClientRect();
  if (!bounds.width || !bounds.height)
    throw new Error("Show the chart and try saving it again.");
  const width = Math.ceil(bounds.width);
  const height = Math.ceil(bounds.height);
  const image = await chartImage(svg, width, height);
  const exportWidth = Math.max(480, width + 48);
  const chartWidth = exportWidth - 48;
  const chartHeight = Math.round((height * chartWidth) / width);
  const exportHeight = chartHeight + 104;
  const canvas = document.createElement("canvas");
  canvas.width = exportWidth * 2;
  canvas.height = exportHeight * 2;
  const context = canvas.getContext("2d");
  if (!context)
    throw new Error(
      "This browser couldn’t save the chart. Try downloading the numbers instead.",
    );
  const style = getComputedStyle(svg);
  context.scale(2, 2);
  context.fillStyle = chartBackground(svg);
  context.fillRect(0, 0, exportWidth, exportHeight);
  context.fillStyle = style.color;
  context.font = "600 20px system-ui, sans-serif";
  context.fillText(title, 24, 35, chartWidth);
  context.drawImage(image, 24, 55, chartWidth, chartHeight);
  drawLegend(
    context,
    exportHeight - 23,
    style,
    Boolean(svg.querySelector(".breach-marker")),
  );
  const png = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!png) throw new Error("The chart couldn’t be saved. Try again.");
  saveDownload(png, "loss-limit-replay.png");
}
