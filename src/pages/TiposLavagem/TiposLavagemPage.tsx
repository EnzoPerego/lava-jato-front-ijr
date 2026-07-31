import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Table } from "../../components/ui/Table";
import { createTipoLavagem, listTiposLavagem, updateTipoLavagem } from "../../services/api";
import type { TipoLavagem } from "../../types";
import "./TiposLavagemPage.css";

export function TiposLavagemPage() {
  const [tipos, setTipos] = useState<TipoLavagem[]>([]);
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadTipos() {
    const data = await listTiposLavagem();
    setTipos(data);
  }

  useEffect(() => {
    loadTipos();
  }, []);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await createTipoLavagem({ nome, preco: Number(preco) });
      setNome("");
      setPreco("");
      await loadTipos();
    } catch {
      setError("Não foi possível criar o tipo de lavagem (verifique se o nome já existe).");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleAtivo(tipo: TipoLavagem) {
    await updateTipoLavagem(tipo.id, { ativo: !tipo.ativo });
    await loadTipos();
  }

  async function handlePriceChange(tipo: TipoLavagem, novoPreco: string) {
    const value = Number(novoPreco);
    if (Number.isNaN(value) || value === tipo.preco) return;
    await updateTipoLavagem(tipo.id, { preco: value });
    await loadTipos();
  }

  return (
    <div className="tipos-lavagem-page">
      <h1 className="tipos-lavagem-page__title">Tipos de lavagem</h1>

      <Card>
        <form className="tipos-lavagem-page__form" onSubmit={handleCreate}>
          <Input label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
          <Input
            label="Preço (R$)"
            type="number"
            min={0}
            step="0.01"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            required
          />
          <div className="tipos-lavagem-page__actions">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Criando..." : "Adicionar tipo"}
            </Button>
          </div>
          {error && (
            <p className="tipos-lavagem-page__message tipos-lavagem-page__message--error">{error}</p>
          )}
        </form>
      </Card>

      <Card>
        <Table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Preço</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tipos.map((tipo) => (
              <tr key={tipo.id}>
                <td data-label="Nome">{tipo.nome}</td>
                <td data-label="Preço">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    defaultValue={tipo.preco}
                    className="tipos-lavagem-page__price-input"
                    onBlur={(e) => handlePriceChange(tipo, e.target.value)}
                  />
                </td>
                <td data-label="Status">{tipo.ativo ? "Ativo" : "Inativo"}</td>
                <td>
                  <button
                    type="button"
                    className="tipos-lavagem-page__link"
                    onClick={() => handleToggleAtivo(tipo)}
                  >
                    {tipo.ativo ? "Desativar" : "Ativar"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
