import type { KpiArea } from "../../types";
import "./KpiAreaFilter.css";

interface KpiAreaFilterProps {
  area: KpiArea;
  onAreaChange: (area: KpiArea) => void;
}

const OPTIONS: { value: KpiArea; label: string }[] = [
  { value: "eficiencia", label: "Eficiência Operacional" },
  { value: "financeiro", label: "Financeiro" },
  { value: "volume", label: "Volume/Operação" },
  { value: "satisfacao", label: "Satisfação do Cliente" },
  { value: "produtividade", label: "Produtividade" },
  { value: "consumo", label: "Consumo de Produto" },
];

export function KpiAreaFilter({ area, onAreaChange }: KpiAreaFilterProps) {
  return (
    <div className="kpi-area-filter">
      <span className="ui-field__label">Área</span>
      <div className="kpi-area-filter__options" role="group" aria-label="Filtrar área de KPIs">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`kpi-area-filter__option ${area === option.value ? "kpi-area-filter__option--active" : ""}`}
            onClick={() => onAreaChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
