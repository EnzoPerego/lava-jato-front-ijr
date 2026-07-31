import { useEffect, useState } from "react";
import { DailyLineChart } from "../../components/charts/DailyLineChart";
import { ProductivityBarChart } from "../../components/charts/ProductivityBarChart";
import { MetricCard } from "../../components/dashboard/MetricCard";
import { PeriodFilter, type PeriodMode } from "../../components/dashboard/PeriodFilter";
import { PrevisaoChuva } from "../../components/dashboard/PrevisaoChuva";
import { Card } from "../../components/ui/Card";
import { Select } from "../../components/ui/Select";
import { useAuth } from "../../hooks/useAuth";
import { useDashboardData } from "../../hooks/useDashboardData";
import { listUsers } from "../../services/api";
import type { User } from "../../types";
import { formatCurrency, formatDateBR, formatMinutes, formatNumber } from "../../utils/format";
import "./DashboardPage.css";

const TODAY = new Date().toISOString().slice(0, 10);

export function DashboardPage() {
  const { user } = useAuth();
  const [periodMode, setPeriodMode] = useState<PeriodMode>("week");
  const [customStart, setCustomStart] = useState(TODAY);
  const [customEnd, setCustomEnd] = useState(TODAY);
  const [employeeId, setEmployeeId] = useState("");
  const [employees, setEmployees] = useState<User[]>([]);

  useEffect(() => {
    if (user?.role === "admin") {
      listUsers().then((users) => setEmployees(users.filter((u) => u.role === "funcionario")));
    }
  }, [user?.role]);

  const { metrics, isLoading, error } = useDashboardData(
    periodMode === "custom"
      ? { startDate: customStart, endDate: customEnd, employeeId: employeeId || undefined }
      : { period: periodMode, employeeId: employeeId || undefined },
  );

  const avgProductivity =
    metrics && metrics.productivity.length > 0
      ? metrics.productivity.reduce((sum, item) => sum + item.clients_served, 0) / metrics.productivity.length
      : null;

  return (
    <div className="dashboard-page">
      <div className="dashboard-page__header">
        <h1 className="dashboard-page__title">Dashboard</h1>
        {metrics && (
          <p className="dashboard-page__period">
            {formatDateBR(metrics.start_date)} — {formatDateBR(metrics.end_date)}
          </p>
        )}
      </div>

      <PrevisaoChuva />

      <Card className="dashboard-page__filters">
        <span className="dashboard-page__filters-title">Filtros</span>
        <div className="dashboard-page__filters-row">
          {user?.role === "admin" && (
            <Select
              label="Funcionário"
              className="dashboard-page__employee-select"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
            >
              <option value="">Todos os funcionários</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </Select>
          )}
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
