import { useEffect, useState } from "react";
import { getLavagensKpis } from "../services/api";
import type { DashboardKpiResponse, KpiArea, QuickPeriod } from "../types";

interface UseLavagensKpisParams {
  area: KpiArea;
  period?: QuickPeriod;
  startDate?: string;
  endDate?: string;
}

export function useLavagensKpis({ area, period, startDate, endDate }: UseLavagensKpisParams) {
  const [data, setData] = useState<DashboardKpiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getLavagensKpis({ area, period, startDate, endDate })
      .then((response) => {
        if (!cancelled) setData(response);
      })
      .catch(() => {
        if (!cancelled) setError("Não foi possível carregar os KPIs.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [area, period, startDate, endDate]);

  return { data, isLoading, error };
}
