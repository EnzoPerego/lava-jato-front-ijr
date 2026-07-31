import { useState, type FormEvent } from "react";
import { createAtendimento } from "../../services/api";
import type { Agendamento, ClienteSugestao, TipoLavagem } from "../../types";
import { formatCurrency } from "../../utils/format";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { BagIcon, LockIcon } from "../ui/icons";
import { ClienteSearch } from "./ClienteSearch";
import { PhotoPicker } from "./PhotoPicker";
import { SignaturePad } from "./SignaturePad";
import "./NovoAtendimentoForm.css";

interface NovoAtendimentoFormProps {
  tipos: TipoLavagem[];
  onCreated: () => void;
  initialFromAgendamento?: Agendamento | null;
}

const EMPTY_FORM = {
  cliente_nome: "",
  cliente_email: "",
  cliente_telefone: "",
  veiculo_modelo: "",
  veiculo_placa: "",
  tipo_lavagem_id: "",
};

export function NovoAtendimentoForm({ tipos, onCreated, initialFromAgendamento }: NovoAtendimentoFormProps) {
  const [form, setForm] = useState(() =>
    initialFromAgendamento
      ? {
          ...EMPTY_FORM,
          cliente_nome: initialFromAgendamento.cliente_nome,
          cliente_telefone: initialFromAgendamento.cliente_telefone,
          tipo_lavagem_id: initialFromAgendamento.tipo_lavagem_id,
        }
      : EMPTY_FORM,
  );
  const [agendamentoId, setAgendamentoId] = useState(initialFromAgendamento?.id);
  const [assinatura, setAssinatura] = useState<string | null>(null);
  const [fotos, setFotos] = useState<string[]>([]);
  const [itensResposta, setItensResposta] = useState<"sim" | "nao" | null>(null);
  const [itensTexto, setItensTexto] = useState("");
  const [itensTravados, setItensTravados] = useState(false);
  const [signatureKey, setSignatureKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const tipoSelecionado = tipos.find((tipo) => tipo.id === form.tipo_lavagem_id) ?? null;
  const itensRespondido =
    itensResposta === "nao" || (itensResposta === "sim" && itensTexto.trim().length > 0);
  const canSubmit = !!assinatura && !!form.tipo_lavagem_id && itensRespondido;

  function handleClienteSelect(cliente: ClienteSugestao) {
    setForm({
      ...form,
      cliente_nome: cliente.cliente_nome,
      cliente_email: cliente.cliente_email ?? "",
      cliente_telefone: cliente.cliente_telefone,
      veiculo_modelo: cliente.veiculo_modelo,
      veiculo_placa: cliente.veiculo_placa,
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit || !assinatura) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await createAtendimento({
        cliente_nome: form.cliente_nome,
        cliente_email: form.cliente_email,
        cliente_telefone: form.cliente_telefone,
        veiculo_modelo: form.veiculo_modelo,
        veiculo_placa: form.veiculo_placa,
        tipo_lavagem_id: form.tipo_lavagem_id,
        termos_aceitos: true,
        assinatura_base64: assinatura,
        fotos_base64: fotos,
        itens_declarados: itensResposta === "sim" && itensTexto.trim() ? itensTexto.trim() : null,
        agendamento_id: agendamentoId,
      });
      setMessage({ type: "success", text: "Atendimento iniciado com sucesso." });
      setForm(EMPTY_FORM);
      setAgendamentoId(undefined);
      setAssinatura(null);
      setFotos([]);
      setItensResposta(null);
      setItensTexto("");
      setItensTravados(false);
      setSignatureKey((key) => key + 1);
      onCreated();
    } catch {
      setMessage({ type: "error", text: "Não foi possível iniciar o atendimento." });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="novo-atendimento-form" onSubmit={handleSubmit}>
      {agendamentoId && (
        <p className="novo-atendimento-form__from-agendamento">
          Preenchido a partir de um agendamento — confira os dados antes de iniciar.
        </p>
      )}

      <div className="novo-atendimento-form__busca">
        <ClienteSearch onSelect={handleClienteSelect} />
      </div>

      <Input
        label="Nome do cliente"
        value={form.cliente_nome}
        onChange={(e) => setForm({ ...form, cliente_nome: e.target.value })}
        required
      />
      <Input
        label="E-mail"
        type="email"
        value={form.cliente_email}
        onChange={(e) => setForm({ ...form, cliente_email: e.target.value })}
        required
      />
      <Input
        label="Telefone"
        value={form.cliente_telefone}
        onChange={(e) => setForm({ ...form, cliente_telefone: e.target.value })}
        required
      />
      <Input
        label="Modelo do veículo"
        value={form.veiculo_modelo}
        onChange={(e) => setForm({ ...form, veiculo_modelo: e.target.value })}
        required
      />
      <Input
        label="Placa"
        value={form.veiculo_placa}
        onChange={(e) => setForm({ ...form, veiculo_placa: e.target.value.toUpperCase() })}
        required
      />
      <Select
        label="Tipo de lavagem"
        value={form.tipo_lavagem_id}
        onChange={(e) => setForm({ ...form, tipo_lavagem_id: e.target.value })}
        required
      >
        <option value="">Selecione...</option>
        {tipos.map((tipo) => (
          <option key={tipo.id} value={tipo.id}>
            {tipo.nome} — {formatCurrency(tipo.preco)}
          </option>
        ))}
      </Select>

      {tipoSelecionado && (
        <p className="novo-atendimento-form__valor">
          Valor: <strong>{formatCurrency(tipoSelecionado.preco)}</strong>
        </p>
      )}

      <div className="novo-atendimento-form__photos">
        <span className="ui-field__label">Fotos do veículo</span>
        <PhotoPicker photos={fotos} onChange={setFotos} />
      </div>

      <div className="novo-atendimento-form__itens">
        <span className="ui-field__label novo-atendimento-form__itens-label">
          <BagIcon /> Pertences no veículo
        </span>

        {itensResposta === null && (
          <div className="novo-atendimento-form__itens-pergunta">
            <p className="novo-atendimento-form__itens-pergunta-texto">
              O cliente está deixando algum pertence de valor no carro?
            </p>
            <div className="novo-atendimento-form__itens-opcoes">
              <button
                type="button"
                className="novo-atendimento-form__itens-opcao"
                onClick={() => setItensResposta("sim")}
              >
                Sim
              </button>
              <button
                type="button"
                className="novo-atendimento-form__itens-opcao"
                onClick={() => setItensResposta("nao")}
              >
                Não, nada de valor
              </button>
            </div>
            <p className="novo-atendimento-form__itens-hint">
              Isso protege você e o cliente em caso de dúvida depois.
            </p>
          </div>
        )}

        {itensResposta === "sim" && (
          <div className="novo-atendimento-form__itens-detalhe">
            <textarea
              className="novo-atendimento-form__itens-texto"
              placeholder="O que está sendo deixado? (ex: notebook no banco de trás)"
              value={itensTexto}
              onChange={(e) => setItensTexto(e.target.value)}
              disabled={itensTravados}
              rows={2}
              autoFocus
            />
            {!itensTravados && (
              <button
                type="button"
                className="novo-atendimento-form__itens-mudar"
                onClick={() => {
                  setItensResposta(null);
                  setItensTexto("");
                }}
              >
                Mudar resposta
              </button>
            )}
          </div>
        )}

        {itensResposta === "nao" && (
          <div className="novo-atendimento-form__itens-confirmado">
            <span>Nenhum item declarado</span>
            {!itensTravados && (
              <button
                type="button"
                className="novo-atendimento-form__itens-mudar"
                onClick={() => setItensResposta(null)}
              >
                Mudar resposta
              </button>
            )}
          </div>
        )}

        {itensTravados && (
          <span className="novo-atendimento-form__itens-lock">
            <LockIcon /> Travado após o início da assinatura
          </span>
        )}
      </div>

      <div className="novo-atendimento-form__termos">
        <p className="novo-atendimento-form__termos-texto">
          Ao assinar abaixo, o cliente confirma que leu e concorda com os{" "}
          <a
            href="/termos.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="novo-atendimento-form__link"
          >
            Termos e Condições
          </a>
          .
        </p>
      </div>

      <div className="novo-atendimento-form__signature">
        <span className="ui-field__label">Assinatura do cliente</span>
        <SignaturePad
          key={signatureKey}
          onChange={setAssinatura}
          onStart={() => {
            setItensTravados(true);
            setItensResposta((atual) => atual ?? "nao");
          }}
        />
      </div>

      <div className="novo-atendimento-form__actions">
        <Button type="submit" disabled={!canSubmit || isSaving}>
          {isSaving ? "Iniciando..." : "Iniciar atendimento"}
        </Button>
      </div>

      {message && (
        <p className={`novo-atendimento-form__message novo-atendimento-form__message--${message.type}`}>
          {message.text}
        </p>
      )}
    </form>
  );
}
