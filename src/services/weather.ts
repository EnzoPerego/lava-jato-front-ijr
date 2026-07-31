// Previsão do tempo pra loja (Moema, São Paulo) — usa a API pública da
// Open-Meteo, que não exige chave/cadastro, por isso é chamada direto do
// navegador em vez de passar pelo backend.
const LATITUDE = -23.5936;
const LONGITUDE = -46.6647;
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export interface PrevisaoDia {
  data: string;
  probabilidade: number;
  volumeMm: number;
  weathercode: number;
  /** intensidade esperada de chuva, de 0 (nada) a 5 (chuva forte) — pondera
   * o volume previsto (mm) pela probabilidade, pra um dia com muita chuva
   * mas baixa chance não pesar tanto quanto um dia com alta chance */
  bucket: number;
}

export const BUCKET_CHUVA_FORTE = 4;

function calcularBucket(probabilidade: number, volumeMm: number): number {
  const esperadoMm = (probabilidade / 100) * volumeMm;
  if (esperadoMm <= 0) return 0;
  if (esperadoMm <= 1) return 1;
  if (esperadoMm <= 3) return 2;
  if (esperadoMm <= 7) return 3;
  if (esperadoMm <= 15) return 4;
  return 5;
}

export async function getPrevisaoSemana(): Promise<PrevisaoDia[]> {
  const params = new URLSearchParams({
    latitude: String(LATITUDE),
    longitude: String(LONGITUDE),
    daily: "precipitation_sum,precipitation_probability_max,weathercode",
    timezone: "America/Sao_Paulo",
    forecast_days: "7",
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!response.ok) throw new Error("Falha ao buscar previsão do tempo");

  const data = await response.json();
  const dias: string[] = data.daily.time;
  const volumes: number[] = data.daily.precipitation_sum;
  const probabilidades: number[] = data.daily.precipitation_probability_max;
  const weathercodes: number[] = data.daily.weathercode;

  return dias.map((dataISO, index) => ({
    data: dataISO,
    probabilidade: probabilidades[index],
    volumeMm: volumes[index],
    weathercode: weathercodes[index],
    bucket: calcularBucket(probabilidades[index], volumes[index]),
  }));
}
