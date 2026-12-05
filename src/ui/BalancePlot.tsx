import { useId, useMemo, type Ref } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReplayResult } from "../engine/replayTypes";
import { formatDateTime, formatMoney } from "../lib/formatReplay";
import { getTimeAxis, formatBalanceTick } from "../lib/chartTicks";
import { sampleReplayPoints } from "../lib/chartSeries";

const balanceColor = "var(--chart-balance)";

function BreachMarker({ cx = 0, cy = 0 }: { cx?: number; cy?: number }) {
  return (
    <g transform={`translate(${cx} ${cy})`} className="breach-marker">
      <circle
        r="8"
        fill="var(--chart-breach)"
        stroke="var(--surface)"
        strokeWidth="2"
      />
      <path
        d="M-2.5,-2.5 L2.5,2.5 M2.5,-2.5 L-2.5,2.5"
        stroke="white"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

export function BalancePlot({
  result,
  plotRef,
}: {
  result: ReplayResult;
  plotRef: Ref<HTMLDivElement>;
}) {
  const gradientId = useId();
  const { points, firstBreachIndex } = result;
  const breach =
    firstBreachIndex === null ? undefined : points[firstBreachIndex];
  const displayedPoints = useMemo(() => sampleReplayPoints(result), [result]);
  const { timeDomain, timeTicks, timeFormatter, oneTime } =
    getTimeAxis(displayedPoints);
  return (
    <div ref={plotRef} className="chart-plot">
      <ResponsiveContainer
        width="100%"
        height="100%"
        minWidth={0}
        initialDimension={{ width: 320, height: 240 }}
      >
        <ComposedChart
          data={displayedPoints}
          margin={{ top: 13, left: 0, right: 12, bottom: 0 }}
          accessibilityLayer
          title="Account balance and loss limit"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={balanceColor} stopOpacity={0.12} />
              <stop offset="100%" stopColor={balanceColor} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="var(--chart-grid)"
            strokeDasharray="3 4"
          />
          <XAxis
            dataKey="time"
            type="number"
            domain={timeDomain}
            ticks={timeTicks}
            tickFormatter={timeFormatter}
            minTickGap={18}
            tickMargin={10}
            tick={{ fill: "var(--muted-ink)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            height={34}
          />
          <YAxis
            type="number"
            domain={["auto", "auto"]}
            tickCount={5}
            width={65}
            tickFormatter={formatBalanceTick}
            tick={{ fill: "var(--muted-ink)", fontSize: 11 }}
            tickMargin={9}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            isAnimationActive={false}
            formatter={(value) => formatMoney(Number(value))}
            labelFormatter={(time) => formatDateTime(Number(time))}
            cursor={{ stroke: "var(--chart-grid)" }}
            contentStyle={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--line)",
              borderRadius: 6,
              fontSize: 12,
            }}
            labelStyle={{ color: "var(--ink)", fontWeight: 600 }}
          />
          <Area
            dataKey="balanceCents"
            name="Balance"
            type="linear"
            stroke={balanceColor}
            strokeWidth={2.7}
            baseValue="dataMin"
            fill={`url(#${gradientId})`}
            dot={oneTime}
            activeDot={{ r: 3 }}
            isAnimationActive={false}
          />
          <Line
            dataKey="floorCents"
            name="Loss limit"
            type="stepAfter"
            stroke="var(--chart-floor)"
            strokeDasharray="6 5"
            strokeWidth={1.9}
            dot={oneTime}
            activeDot={false}
            isAnimationActive={false}
          />
          {breach && (
            <ReferenceDot
              x={breach.time}
              y={breach.balanceCents}
              shape={<BreachMarker />}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
