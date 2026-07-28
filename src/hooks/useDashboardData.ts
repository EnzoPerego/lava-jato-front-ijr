import { useEffect, useState } from "react";
import { getDashboardMetrics } from "../services/api";
import type { DashboardMetrics, PeriodFilter } from "../types";

export function useDashboardData(period: PeriodFilter) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getDashboardMetrics(period)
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
  }, [period]);

  return { metrics, isLoading, error };
}
