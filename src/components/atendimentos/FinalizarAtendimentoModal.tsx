import { useState } from "react";
import { finalizarAtendimento } from "../../services/api";
import type { Atendimento } from "../../types";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { SignaturePad } from "./SignaturePad";
import "./FinalizarAtendimentoModal.css";

interface FinalizarAtendimentoModalProps {
  atendimento: Atendimento;
  onClose: () => void;
  onFinalized: () => void;
}

function elapsedMinutes(iso: string): number {
  return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
}

export function FinalizarAtendimentoModal({ atendimento, onClose, onFinalized }: FinalizarAtendimentoModalProps) {
  const [duracao, setDuracao] = useState(String(elapsedMinutes(atendimento.iniciado_em)));
  const [observacoes, setObservacoes] = useState("");
  const [semCliente, setSemCliente] = useState(false);
  const [assinaturaEntrega, setAssinaturaEntrega] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canConfirm = semCliente || !!assinaturaEntrega;

  async function handleConfirm() {
    if (!canConfirm) return;
    setIsSaving(true);
    setError(null);
    try {
      await finalizarAtendimento(atendimento.id, {
        duracao_minutos: duracao ? Number(duracao) : null,
        observacoes: observacoes || null,
        assinatura_entrega_base64: semCliente ? null : assinaturaEntrega,
        entrega_sem_cliente: semCliente,
      });
      onFinalized();
    } catch {
      setError("Não foi possível concluir o atendimento.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal title={`Finalizar atendimento — ${atendimento.cliente_nome}`} onClose={onClose}>
      <div className="finalizar-modal__row">
        <label className="finalizar-modal__field">
          Duração (min)
          <input type="number" min={0} value={duracao} onChange={(e) => setDuracao(e.target.value)} />
        </label>
        <label className="finalizar-modal__field">
          Observações
          <input type="text" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
        </label>
      </div>

      <label className="finalizar-modal__checkbox">
        <input type="checkbox" checked={semCliente} onChange={(e) => setSemCliente(e.target.checked)} />
        Cliente não está presente (concluir sem assinatura de entrega)
      </label>

      {!semCliente && (
        <div className="finalizar-modal__signature">
          <span className="ui-field__label">Assinatura de confirmação de entrega</span>
          <SignaturePad onChange={setAssinaturaEntrega} />
        </div>
      )}

      {error && <p className="finalizar-modal__error">{error}</p>}

      <div className="finalizar-modal__actions">
        <Button type="button" disabled={!canConfirm || isSaving} onClick={handleConfirm}>
          {isSaving ? "Confirmando..." : "Confirmar entrega"}
        </Button>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </Modal>
  );
}
