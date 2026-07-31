import { useMemo } from "react";
import type { Agendamento, EstatisticasAgendamento } from "../../types";
import { formatDateBR, formatNumber, formatPercent } from "../../utils/format";
import { MetricCard } from "../dashboard/MetricCard";
import { CAPACIDADE_DIARIA } from "./AgendaCalendario";
import "./AgendaResumo.css";

interface AgendaResumoProps {
  agendamentos: Agendamento[];
  estatisticas: EstatisticasAgendamento | null;
}

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// dias úteis que ainda restam na semana atual — se hoje é fim de semana,
// usa a semana útil seguinte inteira (não faz sentido mostrar 0/0)
function diasUteisRestantesDaSemana(hoje: Date): string[] {
  const weekday = hoje.getDay(); // 0=dom .. 6=sáb
  let segunda: Date;
  if (weekday === 0) segunda = addDays(hoje, 1);
  else if (weekday === 6) segunda = addDays(hoje, 2);
  else segunda = addDays(hoje, 1 - weekday);

  const hojeISO = toISODate(hoje);
  return [0, 1, 2, 3, 4]
    .map((offset) => toISODate(addDays(segunda, offset)))
    .filter((iso) => iso >= hojeISO);
}

function maisFrequente(
  agendamentos: Agendamento[],
  key: (agendamento: Agendamento) => string,
): { valor: string; count: number } | null {
  const counts = new Map<string, number>();
  for (const agendamento of agendamentos) {
    const valor = key(agendamento);
    counts.set(valor, (counts.get(valor) ?? 0) + 1);
  }
  let best: { valor: string; count: number } | null = null;
  for (const [valor, count] of counts) {
    if (!best || count > best.count) best = { valor, count };
  }
  return best;
}

export function AgendaResumo({ agendamentos, estatisticas }: AgendaResumoProps) {
  const now = useMemo(() => new Date(), []);
  const todayISO = toISODate(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isWeekendToday = now.getDay() === 0 || now.getDay() === 6;

  function aindaVaiChegar(agendamento: Agendamento): boolean {
    if (agendamento.data > todayISO) return true;
    if (agendamento.data < todayISO) return false;
    const [h, m] = agendamento.horario.split(":").map(Number);
    return h * 60 + m >= nowMinutes;
  }

  const proximoAgendamento = useMemo(() => {
    return (
      agendamentos
        .filter((a) => a.status === "agendado" && aindaVaiChegar(a))
        .sort((a, b) => (a.data === b.data ? a.horario.localeCompare(b.horario) : a.data.localeCompare(b.data)))[0] ??
      null
    );
  }, [agendamentos, todayISO, nowMinutes]);

  const agendamentosHoje = useMemo(() => {
    return agendamentos.filter((a) => a.status === "agendado" && a.data === todayISO && aindaVaiChegar(a)).length;
  }, [agendamentos, todayISO, nowMinutes]);

  const ocupacaoSemana = useMemo(() => {
    const dias = diasUteisRestantesDaSemana(now);
    const capacidade = dias.length * CAPACIDADE_DIARIA;
    if (capacidade === 0) return null;
    const reservados = agendamentos.filter((a) => dias.includes(a.data)).length;
    return { pct: reservados / capacidade, reservados, capacidade };
  }, [agendamentos, now]);

  const diaMaisCheio = useMemo(() => {
    const porDia = new Map<string, number>();
    for (const a of agendamentos) porDia.set(a.data, (porDia.get(a.data) ?? 0) + 1);
    let best: { data: string; count: number } | null = null;
    for (const [data, count] of porDia) {
      if (!best || count > best.count) best = { data, count };
    }
    return best;
  }, [agendamentos]);

  const servicoMaisAgendado = useMemo(
    () => maisFrequente(agendamentos, (a) => a.tipo_lavagem_nome),
    [agendamentos],
  );
  const horarioMaisProcurado = useMemo(() => maisFrequente(agendamentos, (a) => a.horario), [agendamentos]);

  return (
    <div className="agenda-resumo">
      <MetricCard
        label="Próximo agendamento"
        value={proximoAgendamento ? proximoAgendamento.cliente_nome : "—"}
        hint={
          proximoAgendamento
            ? `${formatDateBR(proximoAgendamento.data)} às ${proximoAgendamento.horario}`
            : "Nenhum agendamento futuro"
        }
      />

      <MetricCard
        label="Agendamentos hoje"
        value={isWeekendToday ? "—" : formatNumber(agendamentosHoje)}
        hint={isWeekendToday ? "Fechado aos fins de semana" : "ainda faltam chegar"}
      />

      <MetricCard
        label="Ocupação da semana"
        value={ocupacaoSemana ? formatPercent(ocupacaoSemana.pct) : "—"}
        hint={
          ocupacaoSemana
            ? `${ocupacaoSemana.reservados} de ${ocupacaoSemana.capacidade} horários (dias úteis restantes)`
            : "Sem dias úteis restantes essa semana"
        }
      />

      <MetricCard
        label="Taxa de conversão"
        value={estatisticas?.taxa_conversao != null ? formatPercent(estatisticas.taxa_conversao) : "—"}
        hint={
          estatisticas && estatisticas.total_resolvidos > 0
            ? `de ${estatisticas.total_resolvidos} agendamentos já resolvidos`
            : "Ainda sem agendamentos concluídos ou cancelados"
        }
      />

      <MetricCard
        label="Taxa de cancelamento"
        value={estatisticas?.taxa_cancelamento != null ? formatPercent(estatisticas.taxa_cancelamento) : "—"}
        hint={
          estatisticas && estatisticas.total_resolvidos > 0
            ? `de ${estatisticas.total_resolvidos} agendamentos já resolvidos`
            : "Ainda sem agendamentos concluídos ou cancelados"
        }
      />

      <MetricCard
        label="Dia mais cheio"
        value={diaMaisCheio ? formatDateBR(diaMaisCheio.data) : "—"}
        hint={diaMaisCheio ? `${diaMaisCheio.count} agendamento${diaMaisCheio.count === 1 ? "" : "s"}` : "Nenhum agendamento futuro"}
      />

      <MetricCard
        label="Serviço mais agendado"
        value={servicoMaisAgendado ? servicoMaisAgendado.valor : "—"}
        hint={servicoMaisAgendado ? `${servicoMaisAgendado.count} agendamentos` : "Nenhum agendamento futuro"}
      />

      <MetricCard
        label="Horário mais procurado"
        value={horarioMaisProcurado ? horarioMaisProcurado.valor : "—"}
        hint={horarioMaisProcurado ? `${horarioMaisProcurado.count} agendamentos nesse horário` : "Nenhum agendamento futuro"}
      />
    </div>
  );
}
