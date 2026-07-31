import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FluxoDoDia } from "../../components/atendimentos/FluxoDoDia";
import { NovoAtendimentoForm } from "../../components/atendimentos/NovoAtendimentoForm";
import { Card } from "../../components/ui/Card";
import { getFluxoDia, listTiposLavagem } from "../../services/api";
import type { Agendamento, FluxoDoDiaResponse, TipoLavagem } from "../../types";
import "./AtendimentosPage.css";

export function AtendimentosPage() {
  const location = useLocation();
  const prefillAgendamento = (location.state as { prefillAgendamento?: Agendamento } | null)
    ?.prefillAgendamento;
  const [tipos, setTipos] = useState<TipoLavagem[]>([]);
  const [fluxo, setFluxo] = useState<FluxoDoDiaResponse | null>(null);
  const [isLoadingFluxo, setIsLoadingFluxo] = useState(true);

  const loadFluxo = useCallback(async () => {
    setIsLoadingFluxo(true);
    try {
      const data = await getFluxoDia();
      setFluxo(data);
    } finally {
      setIsLoadingFluxo(false);
    }
  }, []);

  useEffect(() => {
    listTiposLavagem(true).then(setTipos);
    loadFluxo();
  }, [loadFluxo]);

  return (
    <div className="atendimentos-page">
      <h1 className="atendimentos-page__title">Atendimentos</h1>

      <Card>
        <h2 className="atendimentos-page__subtitle">Novo atendimento</h2>
        <NovoAtendimentoForm
          tipos={tipos}
          onCreated={loadFluxo}
          initialFromAgendamento={prefillAgendamento}
        />
      </Card>

      <Card>
        <h2 className="atendimentos-page__subtitle">Fluxo do dia</h2>
        {isLoadingFluxo || !fluxo ? (
          <p className="atendimentos-page__empty">Carregando...</p>
        ) : (
          <FluxoDoDia fluxo={fluxo} onChanged={loadFluxo} />
        )}
      </Card>
    </div>
  );
}
