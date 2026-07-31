import { useEffect, useState } from "react";
import { BUCKET_CHUVA_FORTE, getPrevisaoSemana, type PrevisaoDia } from "../../services/weather";
import { CloudIcon, RainIcon, SunIcon } from "../ui/icons";
import { Card } from "../ui/Card";
import "./PrevisaoChuva.css";

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const DIAS_SEMANA_COMPLETO = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

function getWeekday(dataISO: string): number {
  const [year, month, day] = dataISO.split("-").map(Number);
  return new Date(year, month - 1, day).getDay();
}

function formatDiaSemana(dataISO: string): string {
  return DIAS_SEMANA[getWeekday(dataISO)];
}

function formatDiaSemanaCompleto(dataISO: string): string {
  return DIAS_SEMANA_COMPLETO[getWeekday(dataISO)];
}

function formatDiaMes(dataISO: string): string {
  const [, month, day] = dataISO.split("-");
  return `${day}/${month}`;
}

function IconePrevisao({ dia }: { dia: PrevisaoDia }) {
  if (dia.bucket === 0) return <SunIcon />;
  if (dia.bucket <= 2) return <CloudIcon />;
  return <RainIcon />;
}

export function PrevisaoChuva() {
  const [dias, setDias] = useState<PrevisaoDia[] | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    getPrevisaoSemana()
      .then(setDias)
      .catch(() => setFalhou(true));
  }, []);

  if (falhou || !dias) return null;

  const diaChuvaForte = dias.find((dia) => dia.bucket >= BUCKET_CHUVA_FORTE);

  return (
    <Card className="previsao-chuva">
      <span className="previsao-chuva__titulo">Previsão da semana</span>
      {diaChuvaForte && (
        <p className="previsao-chuva__aviso">
          Chuva forte prevista para {formatDiaSemanaCompleto(diaChuvaForte.data)} (
          {formatDiaMes(diaChuvaForte.data)}) — se programe.
        </p>
      )}
      <div className="previsao-chuva__faixa">
        {dias.map((dia) => (
          <div
            key={dia.data}
            className={`previsao-chuva__dia previsao-chuva__dia--bucket-${dia.bucket}`}
            title={`${dia.probabilidade}% de chance de chuva, ${dia.volumeMm}mm previstos`}
          >
            <span className="previsao-chuva__dia-semana">{formatDiaSemana(dia.data)}</span>
            <IconePrevisao dia={dia} />
            <span className="previsao-chuva__dia-data">{formatDiaMes(dia.data)}</span>
          </div>
        ))}
      </div>
      <div className="previsao-chuva__legenda">
        <span>Sem chuva</span>
        {[0, 1, 2, 3, 4, 5].map((bucket) => (
          <span key={bucket} className={`previsao-chuva__legenda-swatch previsao-chuva__dia--bucket-${bucket}`} />
        ))}
        <span>Chuva forte</span>
      </div>
    </Card>
  );
}
