import { useState } from "react";
import { DailyLineChart } from "../../components/charts/DailyLineChart";
import { ProductivityBarChart } from "../../components/charts/ProductivityBarChart";
import { MetricCard } from "../../components/dashboard/MetricCard";
import { PeriodFilter } from "../../components/dashboard/PeriodFilter";
import { Card } from "../../components/ui/Card";
import { useDashboardData } from "../../hooks/useDashboardData";
import type { PeriodFilter as PeriodFilterType } from "../../types";
import { formatCurrency, formatDateBR, formatMinutes, formatNumber, formatScore } from "../../utils/format";
import "./DashboardPage.css";

export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodFilterType>("week");
  const { metrics, isLoading, error } = useDashboardData(period);

  const avgProductivity =
    metrics && metrics.productivity.length > 0
      ? metrics.productivity.reduce((sum, item) => sum + item.clients_served, 0) / metrics.productivity.length
      : null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-page__toolbar">
        <div>
          <h1 className="dashboard-page__title">Dashboard</h1>
          {metrics && (
            <p className="dashboard-page__period">
              {formatDateBR(metrics.start_date)} — {formatDateBR(metrics.end_date)}
            </p>
          )}
        </div>
        <PeriodFilter value={period} onChange={setPeriod} />
      </div>

      {error && <p className="dashboard-page__error">{error}</p>}

      {isLoading || !metrics ? (
        <p className="dashboard-page__loading">Carregando métricas...</p>
      ) : (
        <>
          <div className="dashboard-page__grid dashboard-page__grid--metrics">
            <MetricCard label="Clientes atendidos" value={formatNumber(metrics.clients_served)} />
            <MetricCard label="Faturamento" value={formatCurrency(metrics.revenue)} />
            <MetricCard
              label="Tempo médio de atendimento"
              value={formatMinutes(metrics.avg_service_time_minutes)}
            />
            <MetricCard
              label="Produtividade média"
              value={avgProductivity === null ? "—" : `${formatNumber(Math.round(avgProductivity))} /func.`}
              hint="atendimentos por funcionário no período"
            />
            <MetricCard label="Satisfação dos clientes" value={formatScore(metrics.satisfaction_score)} />
          </div>

          <div className="dashboard-page__grid dashboard-page__grid--charts">
            <Card>
              <h2 className="dashboard-page__card-title">Clientes atendidos por dia</h2>
              <DailyLineChart data={metrics.daily_series} dataKey="clients_served" color="series1" valueFormatter={formatNumber} />
            </Card>
            <Card>
              <h2 className="dashboard-page__card-title">Faturamento por dia</h2>
              <DailyLineChart data={metrics.daily_series} dataKey="revenue" color="series2" valueFormatter={formatCurrency} />
            </Card>
          </div>

          <Card>
            <h2 className="dashboard-page__card-title">Produtividade por funcionário</h2>
            {metrics.productivity.length === 0 ? (
              <p className="dashboard-page__empty">Nenhum lançamento neste período.</p>
            ) : (
              <ProductivityBarChart data={metrics.productivity} />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
