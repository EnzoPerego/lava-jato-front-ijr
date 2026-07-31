import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { importarLavagens, type ImportarLavagensResponse } from "../../services/api";
import "./ImportarBasePage.css";

export function ImportarBasePage() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [resultado, setResultado] = useState<ImportarLavagensResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setArquivo(event.target.files?.[0] ?? null);
    setResultado(null);
    setError(null);
  }

  async function handleImportar() {
    if (!arquivo) return;
    setIsImporting(true);
    setError(null);
    setResultado(null);
    try {
      const resposta = await importarLavagens(arquivo);
      setResultado(resposta);
      setArquivo(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Não foi possível importar a planilha. Verifique se o arquivo está no formato esperado.");
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="importar-base-page">
      <h1 className="importar-base-page__title">Importar base de lavagens</h1>
      <p className="importar-base-page__subtitle">
        Envie a planilha (.xlsx) com os dados históricos de lavagens. Linhas já importadas
        anteriormente não são duplicadas — apenas as novas são adicionadas.
      </p>

      <Card>
        <div className="importar-base-page__upload">
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            className="importar-base-page__input"
          />
          <Button onClick={handleImportar} disabled={!arquivo || isImporting}>
            {isImporting ? "Importando..." : "Importar"}
          </Button>
        </div>

        {error && (
          <p className="importar-base-page__message importar-base-page__message--error">{error}</p>
        )}

        {resultado && (
          <div className="importar-base-page__resultado">
            <p className="importar-base-page__message importar-base-page__message--success">
              {resultado.linhas_novas.toLocaleString("pt-BR")} lavagens novas importadas,{" "}
              {resultado.linhas_existentes.toLocaleString("pt-BR")} já existiam.
            </p>
            {resultado.erros.length > 0 && (
              <div className="importar-base-page__erros">
                <p className="importar-base-page__message importar-base-page__message--warning">
                  {resultado.erros.length} linha(s) não puderam ser importadas:
                </p>
                <ul className="importar-base-page__erros-lista">
                  {resultado.erros.map((erro, index) => (
                    <li key={index}>{erro}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
