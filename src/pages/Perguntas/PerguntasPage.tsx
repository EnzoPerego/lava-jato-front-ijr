import { useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { perguntar } from "../../services/api";
import "./PerguntasPage.css";

export function PerguntasPage() {
  const [pergunta, setPergunta] = useState("");
  const [resposta, setResposta] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!pergunta.trim()) return;
    setIsLoading(true);
    setError(null);
    setResposta(null);
    try {
      const resultado = await perguntar(pergunta.trim());
      setResposta(resultado);
    } catch {
      setError("Não foi possível obter uma resposta no momento. Tenta de novo em instantes.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="perguntas-page">
      <h1 className="perguntas-page__title">Perguntas</h1>
      <p className="perguntas-page__subtitle">
        Tire dúvidas sobre o processo interno da empresa.
      </p>

      <Card>
        <form className="perguntas-page__form" onSubmit={handleSubmit}>
          <textarea
            className="perguntas-page__textarea"
            placeholder="Digite sua pergunta..."
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            rows={3}
          />
          <Button type="submit" disabled={isLoading || !pergunta.trim()}>
            {isLoading ? "Perguntando..." : "Perguntar"}
          </Button>
        </form>
      </Card>

      {isLoading && <p className="perguntas-page__empty">Buscando resposta...</p>}

      {error && <p className="perguntas-page__message perguntas-page__message--error">{error}</p>}

      {resposta && (
        <Card>
          <p className="perguntas-page__resposta">{resposta}</p>
        </Card>
      )}
    </div>
  );
}
