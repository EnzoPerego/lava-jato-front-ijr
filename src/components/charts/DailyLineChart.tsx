import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyPoint } from "../../types";
import { getChartColors } from "./chartColors";
import "./charts.css";

interface DailyLineChartProps {
  data: DailyPoint[];
  dataKey: "clients_served" | "revenue";
  color: "series1" | "series2";
  valueFormatter: (value: number) => string;
}

function formatDateShort(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

export function DailyLineChart({ data, dataKey, color, valueFormatter }: DailyLineChartProps) {
  const [colors, setColors] = useState(() => getChartColors());

  useEffect(() => {
    setColors(getChartColors());
  }, []);

  const strokeColor = color === "series1" ? colors.series1 : colors.series2;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={colors.grid} strokeDasharray="0" />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateShort}
          stroke={colors.axis}
          tick={{ fill: colors.textMuted, fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: colors.axis }}
        />
        <YAxis
          tickFormatter={valueFormatter}
          stroke={colors.axis}
          tick={{ fill: colors.textMuted, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={56}
        />
        <Tooltip
          formatter={(value) => valueFormatter(Number(value))}
          labelFormatter={(label) => formatDateShort(String(label))}
          contentStyle={{
            background: colors.surface,
            border: `1px solid ${colors.grid}`,
            borderRadius: 8,
            fontSize: 12,
          }}
          itemStyle={{ color: colors.textSecondary }}
          labelStyle={{ color: colors.textMuted }}
        />
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke={strokeColor}
          strokeWidth={2}
          dot={{ r: 4, fill: strokeColor, stroke: colors.surface, strokeWidth: 2 }}
          activeDot={{ r: 5, fill: strokeColor, stroke: colors.surface, strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
