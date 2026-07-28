import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Table } from "../../components/ui/Table";
import { useAuth } from "../../hooks/useAuth";
import { createRecord, listRecords, updateRecord, type RecordPayload } from "../../services/api";
import type { OperationalRecord } from "../../types";
import { formatCurrency, formatDateBR, formatNumber, formatScore } from "../../utils/format";
import "./DataEntryPage.css";

const TODAY = new Date().toISOString().slice(0, 10);

const EMPTY_FORM: RecordPayload = {
  record_date: TODAY,
  clients_served: 0,
  revenue: 0,
  avg_service_time_minutes: 0,
  satisfaction_score: null,
  notes: null,
};

export function DataEntryPage() {
  const { user } = useAuth();
  const [form, setForm] = useState<RecordPayload>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [records, setRecords] = useState<OperationalRecord[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function loadRecords() {
    if (!user) return;
    const data = await listRecords("month", user.id);
    setRecords(data.sort((a, b) => (a.record_date < b.record_date ? 1 : -1)));
  }

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  function startEdit(record: OperationalRecord) {
    setEditingId(record.id);
    setForm({
      record_date: record.record_date,
      clients_served: record.clients_served,
      revenue: record.revenue,
      avg_service_time_minutes: record.avg_service_time_minutes,
      satisfaction_score: record.satisfaction_score,
      notes: record.notes,
    });
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      if (editingId) {
        await updateRecord(editingId, form);
        setMessage({ type: "success", text: "Lançamento atualizado com sucesso." });
      } else {
        await createRecord(form);
        setMessage({ type: "success", text: "Lançamento registrado com sucesso." });
      }
      resetForm();
      await loadRecords();
    } catch (error: unknown) {
      const status = (error as { response?: { status?: number } }).response?.status;
      setMessage({
        type: "error",
        text:
          status === 409
            ? "Já existe um lançamento seu para esta data. Selecione-o na tabela abaixo para editar."
            : "Não foi possível salvar o lançamento.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="data-entry-page">
      <h1 className="data-entry-page__title">Lançar dados operacionais</h1>

      <Card>
        <form className="data-entry-page__form" onSubmit={handleSubmit}>
          <Input
            label="Data"
            type="date"
            value={form.record_date}
            max={TODAY}
            onChange={(e) => setForm({ ...form, record_date: e.target.value })}
            required
            disabled={!!editingId}
          />
          <Input
            label="Clientes atendidos"
            type="number"
            min={0}
            value={form.clients_served}
            onChange={(e) => setForm({ ...form, clients_served: Number(e.target.value) })}
            required
          />
          <Input
            label="Faturamento (R$)"
            type="number"
            min={0}
            step="0.01"
            value={form.revenue}
            onChange={(e) => setForm({ ...form, revenue: Number(e.target.value) })}
            required
          />
          <Input
            label="Tempo médio de atendimento (min)"
            type="number"
            min={0}
            value={form.avg_service_time_minutes}
            onChange={(e) => setForm({ ...form, avg_service_time_minutes: Number(e.target.value) })}
            required
          />
          <Input
            label="Satisfação (0 a 10)"
            type="number"
            min={0}
            max={10}
            step="0.1"
            value={form.satisfaction_score ?? ""}
            onChange={(e) =>
              setForm({ ...form, satisfaction_score: e.target.value === "" ? null : Number(e.target.value) })
            }
          />
          <Input
            label="Observações"
            type="text"
            value={form.notes ?? ""}
            onChange={(e) => setForm({ ...form, notes: e.target.value === "" ? null : e.target.value })}
          />

          <div className="data-entry-page__actions">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Salvando..." : editingId ? "Atualizar lançamento" : "Registrar lançamento"}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancelar edição
              </Button>
            )}
          </div>

          {message && (
            <p className={`data-entry-page__message data-entry-page__message--${message.type}`}>{message.text}</p>
          )}
        </form>
      </Card>

      <Card>
        <h2 className="data-entry-page__subtitle">Seus lançamentos recentes</h2>
        {records.length === 0 ? (
          <p className="data-entry-page__empty">Nenhum lançamento nos últimos 30 dias.</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Clientes</th>
                <th>Faturamento</th>
                <th>Tempo médio</th>
                <th>Satisfação</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>{formatDateBR(record.record_date)}</td>
                  <td>{formatNumber(record.clients_served)}</td>
                  <td>{formatCurrency(record.revenue)}</td>
                  <td>{record.avg_service_time_minutes} min</td>
                  <td>{formatScore(record.satisfaction_score)}</td>
                  <td>
                    <button type="button" className="data-entry-page__edit-link" onClick={() => startEdit(record)}>
                      Editar
                    </button>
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
