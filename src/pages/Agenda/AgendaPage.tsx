import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AgendaCalendario } from "../../components/agenda/AgendaCalendario";
import { AgendaResumo } from "../../components/agenda/AgendaResumo";
import { Card } from "../../components/ui/Card";
import { Table } from "../../components/ui/Table";
import { cancelarAgendamento, getEstatisticasAgendamento, listAgendamentos } from "../../services/api";
import type { Agendamento, EstatisticasAgendamento } from "../../types";
import { formatDateBR } from "../../utils/format";
import "./AgendaPage.css";

const STATUS_LABEL: Record<Agendamento["status"], string> = {
  agendado: "Agendado",
  convertido: "Convertido",
  cancelado: "Cancelado",
};

export function AgendaPage() {
  const navigate = useNavigate();
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [estatisticas, setEstatisticas] = useState<EstatisticasAgendamento | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const visibleAgendamentos = selectedDate
    ? agendamentos.filter((agendamento) => agendamento.data === selectedDate)
    : agendamentos;

  async function loadAll() {
    setIsLoading(true);
    try {
      const [agendamentosData, estatisticasData] = await Promise.all([
        listAgendamentos(),
        getEstatisticasAgendamento(),
      ]);
      setAgendamentos(agendamentosData);
      setEstatisticas(estatisticasData);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function handleIniciarAtendimento(agendamento: Agendamento) {
    navigate("/atendimentos", { state: { prefillAgendamento: agendamento } });
  }

  async function handleCancelar(agendamento: Agendamento) {
    await cancelarAgendamento(agendamento.id);
    await loadAll();
  }

  return (
    <div className="agenda-page">
      <h1 className="agenda-page__title">Agenda</h1>
      <p className="agenda-page__subtitle">
        Agendamentos feitos pelo WhatsApp. Nenhum agendamento é criado por aqui.
      </p>

      {!isLoading && (
        <div className="agenda-page__overview">
          {agendamentos.length > 0 && (
            <Card className="agenda-page__calendario-card">
              <AgendaCalendario
                agendamentos={agendamentos}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />
            </Card>
          )}
          <AgendaResumo agendamentos={agendamentos} estatisticas={estatisticas} />
        </div>
      )}

      <Card>
        {selectedDate && (
          <p className="agenda-page__filtro">
            Mostrando agendamentos de <strong>{formatDateBR(selectedDate)}</strong> —{" "}
            <button type="button" className="agenda-page__link" onClick={() => setSelectedDate(null)}>
              ver todos
            </button>
          </p>
        )}
        {isLoading ? (
          <p className="agenda-page__empty">Carregando...</p>
        ) : visibleAgendamentos.length === 0 ? (
          <p className="agenda-page__empty">
            {selectedDate ? "Nenhum agendamento nesse dia." : "Nenhum agendamento futuro."}
          </p>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Horário</th>
                <th>Cliente</th>
                <th>Telefone</th>
                <th>Serviço</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleAgendamentos.map((agendamento) => (
                <tr key={agendamento.id}>
                  <td data-label="Data">{formatDateBR(agendamento.data)}</td>
                  <td data-label="Horário">{agendamento.horario}</td>
                  <td data-label="Cliente">{agendamento.cliente_nome}</td>
                  <td data-label="Telefone">{agendamento.cliente_telefone}</td>
                  <td data-label="Serviço">{agendamento.tipo_lavagem_nome}</td>
                  <td data-label="Status">
                    <span className={`agenda-page__status agenda-page__status--${agendamento.status}`}>
                      {STATUS_LABEL[agendamento.status]}
                    </span>
                  </td>
                  <td className="agenda-page__row-actions">
                    {agendamento.status === "agendado" && (
                      <>
                        <button
                          type="button"
                          className="agenda-page__link"
                          onClick={() => handleIniciarAtendimento(agendamento)}
                        >
                          Iniciar atendimento
                        </button>
                        <button
                          type="button"
                          className="agenda-page__link agenda-page__link--danger"
                          onClick={() => handleCancelar(agendamento)}
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
