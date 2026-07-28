import { Fragment, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { cancelarAtendimento, finalizarAtendimento, getAtendimentoFotos } from "../../services/api";
import type { Atendimento, FluxoDoDiaResponse } from "../../types";
import { formatCurrency } from "../../utils/format";
import { Button } from "../ui/Button";
import { Table } from "../ui/Table";
import "./FluxoDoDia.css";

interface FluxoDoDiaProps {
  fluxo: FluxoDoDiaResponse;
  onChanged: () => void;
}

const STATUS_LABEL: Record<Atendimento["status"], string> = {
  em_andamento: "Em andamento",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

function formatHora(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function elapsedMinutes(iso: string): number {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}

export function FluxoDoDia({ fluxo, onChanged }: FluxoDoDiaProps) {
  const { user } = useAuth();
  const [finalizingId, setFinalizingId] = useState<string | null>(null);
  const [duracao, setDuracao] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [viewingPhotosId, setViewingPhotosId] = useState<string | null>(null);
  const [photosById, setPhotosById] = useState<Record<string, string[]>>({});
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false);

  async function togglePhotos(atendimento: Atendimento) {
    if (viewingPhotosId === atendimento.id) {
      setViewingPhotosId(null);
      return;
    }
    setViewingPhotosId(atendimento.id);
    if (!photosById[atendimento.id]) {
      setIsLoadingPhotos(true);
      try {
        const fotos = await getAtendimentoFotos(atendimento.id);
        setPhotosById((prev) => ({ ...prev, [atendimento.id]: fotos }));
      } finally {
        setIsLoadingPhotos(false);
      }
    }
  }

  function startFinalize(atendimento: Atendimento) {
    setFinalizingId(atendimento.id);
    setDuracao(String(elapsedMinutes(atendimento.iniciado_em)));
    setObservacoes("");
  }

  async function confirmFinalize(id: string) {
    setIsSaving(true);
    try {
      await finalizarAtendimento(id, {
        duracao_minutos: duracao ? Number(duracao) : null,
        observacoes: observacoes || null,
      });
      setFinalizingId(null);
      onChanged();
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCancel(id: string) {
    await cancelarAtendimento(id);
    onChanged();
  }

  function canManage(atendimento: Atendimento): boolean {
    return user?.role === "admin" || user?.id === atendimento.funcionario_id;
  }

  return (
    <div className="fluxo-do-dia">
      <div className="fluxo-do-dia__summary">
        <span>
          <strong>{fluxo.total_concluidos}</strong> concluídos hoje
        </span>
        <span>
          <strong>{fluxo.total_em_andamento}</strong> em andamento
        </span>
        <span>Esperado: <strong>{fluxo.esperado === null ? "—" : fluxo.esperado}</strong></span>
      </div>

      {fluxo.atendimentos.length === 0 ? (
        <p className="fluxo-do-dia__empty">Nenhum atendimento hoje ainda.</p>
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Hora</th>
              <th>Cliente</th>
              <th>Veículo</th>
              <th>Tipo</th>
              <th>Valor</th>
              <th>Funcionário</th>
              <th>Status</th>
              <th>Fotos</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {fluxo.atendimentos.map((atendimento) => (
              <Fragment key={atendimento.id}>
                <tr>
                  <td>{formatHora(atendimento.iniciado_em)}</td>
                  <td>{atendimento.cliente_nome}</td>
                  <td>
                    {atendimento.veiculo_modelo} — {atendimento.veiculo_placa}
                  </td>
                  <td>{atendimento.tipo_lavagem_nome}</td>
                  <td>{formatCurrency(atendimento.valor)}</td>
                  <td>{atendimento.funcionario_nome}</td>
                  <td>
                    <span className={`fluxo-do-dia__status fluxo-do-dia__status--${atendimento.status}`}>
                      {STATUS_LABEL[atendimento.status]}
                    </span>
                  </td>
                  <td>
                    {atendimento.fotos_count > 0 ? (
                      <button
                        type="button"
                        className="fluxo-do-dia__link"
                        onClick={() => togglePhotos(atendimento)}
                      >
                        {atendimento.fotos_count} foto{atendimento.fotos_count > 1 ? "s" : ""}
                      </button>
                    ) : (
                      <span className="fluxo-do-dia__no-photos">—</span>
                    )}
                  </td>
                  <td className="fluxo-do-dia__row-actions">
                    {atendimento.status === "em_andamento" && canManage(atendimento) && (
                      <>
                        <button
                          type="button"
                          className="fluxo-do-dia__link"
                          onClick={() => startFinalize(atendimento)}
                        >
                          Finalizar
                        </button>
                        <button
                          type="button"
                          className="fluxo-do-dia__link fluxo-do-dia__link--danger"
                          onClick={() => handleCancel(atendimento.id)}
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
                {viewingPhotosId === atendimento.id && (
                  <tr className="fluxo-do-dia__photos-row">
                    <td colSpan={9}>
                      {isLoadingPhotos && !photosById[atendimento.id] ? (
                        <p className="fluxo-do-dia__empty">Carregando fotos...</p>
                      ) : (
                        <div className="fluxo-do-dia__photos-grid">
                          {(photosById[atendimento.id] ?? []).map((foto, index) => (
                            <img key={index} src={foto} alt={`Foto ${index + 1} do veículo`} />
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
                {finalizingId === atendimento.id && (
                  <tr className="fluxo-do-dia__finalize-row">
                    <td colSpan={9}>
                      <div className="fluxo-do-dia__finalize-form">
                        <label>
                          Duração (min)
                          <input
                            type="number"
                            min={0}
                            value={duracao}
                            onChange={(e) => setDuracao(e.target.value)}
                          />
                        </label>
                        <label>
                          Observações
                          <input
                            type="text"
                            value={observacoes}
                            onChange={(e) => setObservacoes(e.target.value)}
                          />
                        </label>
                        <Button
                          type="button"
                          disabled={isSaving}
                          onClick={() => confirmFinalize(atendimento.id)}
                        >
                          Confirmar
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => setFinalizingId(null)}>
                          Cancelar
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
