import { useState } from "react";
import { CategoryBarChart } from "../../components/charts/CategoryBarChart";
import { DailyLineChart } from "../../components/charts/DailyLineChart";
import { KpiAreaFilter } from "../../components/dashboard/KpiAreaFilter";
import { MetricCard } from "../../components/dashboard/MetricCard";
import { PeriodFilter, type PeriodMode } from "../../components/dashboard/PeriodFilter";
import { PrevisaoChuva } from "../../components/dashboard/PrevisaoChuva";
import { Card } from "../../components/ui/Card";
import { useLavagensKpis } from "../../hooks/useLavagensKpis";
import type { KpiArea, KpiChartFormat } from "../../types";
import { formatCurrency, formatDecimal, formatMinutes, formatNumber } from "../../utils/format";
import "./DashboardPage.css";

const TODAY = new Date().toISOString().slice(0, 10);

const VALUE_FORMATTERS: Record<KpiChartFormat, (value: number) => string> = {
  number: formatNumber,
  currency: formatCurrency,
  minutes: (value) => formatMinutes(value),
  decimal: formatDecimal,
};

export function DashboardPage() {
  const [area, setArea] = useState<KpiArea>("eficiencia");
  const [periodMode, setPeriodMode] = useState<PeriodMode>("week");
  const [customStart, setCustomStart] = useState(TODAY);
  const [customEnd, setCustomEnd] = useState(TODAY);

  const { data, isLoading, error } = useLavagensKpis(
    periodMode === "custom"
      ? { area, startDate: customStart, endDate: customEnd }
      : { area, period: periodMode },
  );

  return (
    <div className="dashboard-page">
      <div className="dashboard-page__header">
        <h1 className="dashboard-page__title">Dashboard</h1>
      </div>

      <PrevisaoChuva />

      <Card className="dashboard-page__filters">
        <span className="dashboard-page__filters-title">Filtros</span>
        <div className="dashboard-page__filters-row">
          <KpiAreaFilter area={area} onAreaChange={setArea} />
          <PeriodFilter
            mode={periodMode}
            onModeChange={setPeriodMode}
            customStart={customStart}
            customEnd={customEnd}
            onCustomRangeChange={(start, end) => {
              setCustomStart(start);
              setCustomEnd(end);
            }}
          />
        </div>
      </Card>

      {error && <p className="dashboard-page__error">{error}</p>}

      {isLoading || !data ? (
        <p className="dashboard-page__loading">Carregando KPIs...</p>
      ) : (
        <>
          <div className="dashboard-page__grid dashboard-page__grid--metrics">
            {data.cards.map((card) => (
              <MetricCard
                key={card.label}
                label={card.label}
                value={card.value}
                hint={card.hint ?? undefined}
              />
            ))}
          </div>

          <div className="dashboard-page__grid dashboard-page__grid--charts">
            {data.charts.map((chart) => (
              <Card key={chart.title}>
                <h2 className="dashboard-page__card-title">{chart.title}</h2>
                {chart.points.length === 0 ? (
                  <p className="dashboard-page__empty">Nenhum dado neste período.</p>
                ) : chart.type === "line" ? (
                  <DailyLineChart points={chart.points} valueFormatter={VALUE_FORMATTERS[chart.format]} />
                ) : (
                  <CategoryBarChart points={chart.points} valueFormatter={VALUE_FORMATTERS[chart.format]} />
                )}
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
