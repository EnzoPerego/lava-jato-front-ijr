import type { QuickPeriod } from "../../types";
import "./PeriodFilter.css";

export type PeriodMode = QuickPeriod | "custom";

interface PeriodFilterProps {
  mode: PeriodMode;
  onModeChange: (mode: PeriodMode) => void;
  customStart: string;
  customEnd: string;
  onCustomRangeChange: (start: string, end: string) => void;
}

const TODAY = new Date().toISOString().slice(0, 10);

const OPTIONS: { value: PeriodMode; label: string }[] = [
  { value: "day", label: "Hoje" },
  { value: "week", label: "Últimos 7 dias" },
  { value: "month", label: "Últimos 30 dias" },
  { value: "custom", label: "Personalizado" },
];

export function PeriodFilter({ mode, onModeChange, customStart, customEnd, onCustomRangeChange }: PeriodFilterProps) {
  return (
    <div className="period-filter">
      <span className="ui-field__label">Período</span>
      <div className="period-filter__body">
        <div className="period-filter__options" role="group" aria-label="Filtrar período">
          {OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`period-filter__option ${mode === option.value ? "period-filter__option--active" : ""}`}
              onClick={() => onModeChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {mode === "custom" && (
          <div className="period-filter__custom">
            <input
              type="date"
              className="period-filter__date"
              value={customStart}
              max={customEnd}
              onChange={(e) => onCustomRangeChange(e.target.value, customEnd)}
              aria-label="Data inicial"
            />
            <span className="period-filter__custom-sep">até</span>
            <input
              type="date"
              className="period-filter__date"
              value={customEnd}
              min={customStart}
              max={TODAY}
              onChange={(e) => onCustomRangeChange(customStart, e.target.value)}
              aria-label="Data final"
            />
          </div>
        )}
      </div>
    </div>
  );
}
