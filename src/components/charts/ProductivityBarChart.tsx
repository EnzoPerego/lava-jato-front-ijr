import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { EmployeeProductivity } from "../../types";
import { getChartColors } from "./chartColors";
import "./charts.css";

interface ProductivityBarChartProps {
  data: EmployeeProductivity[];
}

export function ProductivityBarChart({ data }: ProductivityBarChartProps) {
  const [colors, setColors] = useState(() => getChartColors());

  useEffect(() => {
    setColors(getChartColors());
  }, []);

  const chartHeight = Math.max(160, data.length * 44);

  return (
    <ResponsiveContainer width="100%" height={chartHeight}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={colors.grid} />
        <XAxis
          type="number"
          stroke={colors.axis}
          tick={{ fill: colors.textMuted, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="employee_name"
          stroke={colors.axis}
          tick={{ fill: colors.textSecondary, fontSize: 13 }}
          tickLine={false}
          axisLine={false}
          width={110}
        />
        <Tooltip
          formatter={(value) => [`${value} clientes`, "Atendidos"]}
          contentStyle={{
            background: colors.surface,
            border: `1px solid ${colors.grid}`,
            borderRadius: 8,
            fontSize: 12,
          }}
          itemStyle={{ color: colors.textSecondary }}
          labelStyle={{ color: colors.textMuted }}
        />
        <Bar dataKey="clients_served" fill={colors.series1} radius={[0, 4, 4, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}
