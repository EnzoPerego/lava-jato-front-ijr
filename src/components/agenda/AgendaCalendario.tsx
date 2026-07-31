import { useMemo, useState } from "react";
import type { Agendamento } from "../../types";
import "./AgendaCalendario.css";

interface AgendaCalendarioProps {
  agendamentos: Agendamento[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
}

// espelha os horários fixos e as vagas por horário do backend (ver
// use_cases/agendamento/constants.py) — 5 horários x 2 vagas
export const CAPACIDADE_DIARIA = 10;
const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function bucketFor(count: number): number {
  if (count === 0) return 0;
  const pct = count / CAPACIDADE_DIARIA;
  if (pct <= 0.2) return 1;
  if (pct <= 0.4) return 2;
  if (pct <= 0.6) return 3;
  if (pct <= 0.8) return 4;
  return 5;
}

export function AgendaCalendario({ agendamentos, selectedDate, onSelectDate }: AgendaCalendarioProps) {
  const today = useMemo(() => new Date(), []);
  const todayISO = toISODate(today);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const countsByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const agendamento of agendamentos) {
      map.set(agendamento.data, (map.get(agendamento.data) ?? 0) + 1);
    }
    return map;
  }, [agendamentos]);

  const isCurrentMonth =
    viewDate.getFullYear() === today.getFullYear() && viewDate.getMonth() === today.getMonth();

  const cells = useMemo(() => {
    const firstWeekday = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
    const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
    const result: (Date | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) result.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      result.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), day));
    }
    return result;
  }, [viewDate]);

  const rawMonthLabel = viewDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const monthLabel = rawMonthLabel.charAt(0).toUpperCase() + rawMonthLabel.slice(1);

  return (
    <div className="agenda-calendario">
      <div className="agenda-calendario__header">
        <button
          type="button"
          className="agenda-calendario__nav"
          onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
          disabled={isCurrentMonth}
          aria-label="Mês anterior"
        >
          ‹
        </button>
        <span className="agenda-calendario__month">{monthLabel}</span>
        <button
          type="button"
          className="agenda-calendario__nav"
          onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
          aria-label="Próximo mês"
        >
          ›
        </button>
      </div>

      <div className="agenda-calendario__weekdays">
        {DIAS_SEMANA.map((label, index) => (
          <span
            key={label}
            className={index === 0 || index === 6 ? "agenda-calendario__weekday--fechado" : undefined}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="agenda-calendario__grid">
        {cells.map((date, index) => {
          if (!date) {
            return <div key={`blank-${index}`} className="agenda-calendario__cell agenda-calendario__cell--blank" />;
          }

          const iso = toISODate(date);
          const weekday = date.getDay();
          const isWeekend = weekday === 0 || weekday === 6;
          const isPast = iso < todayISO;
          const count = countsByDate.get(iso) ?? 0;
          const bucket = bucketFor(count);
          const isSelected = selectedDate === iso;
          const disabled = isWeekend || isPast || count === 0;

          const classNames = [
            "agenda-calendario__cell",
            `agenda-calendario__cell--bucket-${bucket}`,
            isWeekend && "agenda-calendario__cell--fechado",
            isPast && "agenda-calendario__cell--passado",
            iso === todayISO && "agenda-calendario__cell--hoje",
            isSelected && "agenda-calendario__cell--selecionado",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDate(isSelected ? null : iso)}
              className={classNames}
              title={
                isWeekend
                  ? "Não atendemos aos fins de semana"
                  : `${date.getDate()} — ${count} agendamento${count === 1 ? "" : "s"}`
              }
            >
              <span className="agenda-calendario__day">{date.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="agenda-calendario__legend">
        <span>Poucos</span>
        {[0, 1, 2, 3, 4, 5].map((bucket) => (
          <span key={bucket} className={`agenda-calendario__legend-swatch agenda-calendario__cell--bucket-${bucket}`} />
        ))}
        <span>Lotado</span>
      </div>
    </div>
  );
}
