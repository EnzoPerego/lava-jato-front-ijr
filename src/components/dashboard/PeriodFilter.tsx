import type { PeriodFilter as PeriodFilterType } from "../../types";
import "./PeriodFilter.css";

interface PeriodFilterProps {
  value: PeriodFilterType;
  onChange: (period: PeriodFilterType) => void;
}

const OPTIONS: { value: PeriodFilterType; label: string }[] = [
  { value: "week", label: "Últimos 7 dias" },
  { value: "month", label: "Últimos 30 dias" },
];

export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  return (
    <div className="period-filter" role="group" aria-label="Filtrar período">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`period-filter__option ${value === option.value ? "period-filter__option--active" : ""}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
