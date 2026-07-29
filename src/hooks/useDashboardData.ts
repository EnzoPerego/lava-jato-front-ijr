import { useEffect, useState } from "react";
import { getDashboardMetrics } from "../services/api";
import type { DashboardMetrics, QuickPeriod } from "../types";

interface UseDashboardDataParams {
  period?: QuickPeriod;
  startDate?: string;
  endDate?: string;
  employeeId?: string;
}

export function useDashboardData({ period, startDate, endDate, employeeId }: UseDashboardDataParams) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getDashboardMetrics({ period, startDate, endDate, employeeId })
      .then((data) => {
        if (!cancelled) setMetrics(data);
      })
      .catch(() => {
        if (!cancelled) setError("Não foi possível carregar as métricas do dashboard.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [period, startDate, endDate, employeeId]);

  return { metrics, isLoading, error };
}
