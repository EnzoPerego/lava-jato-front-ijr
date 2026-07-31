import axios from "axios";
import type {
  Agendamento,
  Atendimento,
  ClienteSugestao,
  DashboardKpiResponse,
  DashboardMetrics,
  EstatisticasAgendamento,
  FluxoDoDiaResponse,
  KpiArea,
  LoginResponse,
  QuickPeriod,
  TipoLavagem,
  User,
  UserCreateResult,
  UserRole,
} from "../types";

const TOKEN_STORAGE_KEY = "lavajato_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function storeToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

// --- auth ---

export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>("/auth/me");
  return data;
}

// --- users (admin) ---

export async function listUsers(): Promise<User[]> {
  const { data } = await apiClient.get<User[]>("/users");
  return data;
}

export async function createUser(payload: {
  name: string;
  email: string;
  role: UserRole;
}): Promise<UserCreateResult> {
  const { data } = await apiClient.post<UserCreateResult>("/users", payload);
  return data;
}

export async function updateUser(
  id: string,
  payload: { name?: string; role?: UserRole },
): Promise<User> {
  const { data } = await apiClient.put<User>(`/users/${id}`, payload);
  return data;
}

export async function deactivateUser(id: string): Promise<User> {
  const { data } = await apiClient.delete<User>(`/users/${id}`);
  return data;
}

export async function resetUserPassword(id: string): Promise<{ temporary_password: string }> {
  const { data } = await apiClient.post<{ temporary_password: string }>(
    `/users/${id}/reset-password`,
  );
  return data;
}

// --- tipos de lavagem ---

export async function listTiposLavagem(onlyActive = false): Promise<TipoLavagem[]> {
  const { data } = await apiClient.get<TipoLavagem[]>("/tipos-lavagem", {
    params: { only_active: onlyActive },
  });
  return data;
}

export async function createTipoLavagem(payload: {
  nome: string;
  preco: number;
}): Promise<TipoLavagem> {
  const { data } = await apiClient.post<TipoLavagem>("/tipos-lavagem", payload);
  return data;
}

export async function updateTipoLavagem(
  id: string,
  payload: { nome?: string; preco?: number; ativo?: boolean },
): Promise<TipoLavagem> {
  const { data } = await apiClient.put<TipoLavagem>(`/tipos-lavagem/${id}`, payload);
  return data;
}

// --- atendimentos ---

export async function buscarClientes(query: string): Promise<ClienteSugestao[]> {
  const { data } = await apiClient.get<ClienteSugestao[]>("/atendimentos/clientes/buscar", {
    params: { q: query },
  });
  return data;
}

export interface AtendimentoCreatePayload {
  cliente_nome: string;
  cliente_email: string;
  cliente_telefone: string;
  veiculo_modelo: string;
  veiculo_placa: string;
  tipo_lavagem_id: string;
  termos_aceitos: boolean;
  assinatura_base64: string;
  fotos_base64: string[];
  itens_declarados: string | null;
  agendamento_id?: string;
}

export async function createAtendimento(payload: AtendimentoCreatePayload): Promise<Atendimento> {
  const { data } = await apiClient.post<Atendimento>("/atendimentos", payload);
  return data;
}

export async function getAtendimentoFotos(id: string): Promise<string[]> {
  const { data } = await apiClient.get<string[]>(`/atendimentos/${id}/fotos`);
  return data;
}

export interface AtendimentoFinalizarPayload {
  duracao_minutos: number | null;
  observacoes: string | null;
  assinatura_entrega_base64: string | null;
  entrega_sem_cliente: boolean;
}

export async function finalizarAtendimento(
  id: string,
  payload: AtendimentoFinalizarPayload,
): Promise<Atendimento> {
  const { data } = await apiClient.put<Atendimento>(`/atendimentos/${id}/finalizar`, payload);
  return data;
}

export async function cancelarAtendimento(id: string): Promise<Atendimento> {
  const { data } = await apiClient.put<Atendimento>(`/atendimentos/${id}/cancelar`);
  return data;
}

// --- agenda ---

export async function listAgendamentos(): Promise<Agendamento[]> {
  const { data } = await apiClient.get<Agendamento[]>("/agendamentos");
  return data;
}

export async function cancelarAgendamento(id: string): Promise<Agendamento> {
  const { data } = await apiClient.put<Agendamento>(`/agendamentos/${id}/cancelar`);
  return data;
}

export async function getEstatisticasAgendamento(): Promise<EstatisticasAgendamento> {
  const { data } = await apiClient.get<EstatisticasAgendamento>("/agendamentos/estatisticas");
  return data;
}

// --- perguntas (RAG interno) ---

export async function perguntar(pergunta: string): Promise<string> {
  const { data } = await apiClient.post<{ resposta: string }>("/perguntas", { pergunta });
  return data.resposta;
}

// --- dashboard ---

export interface DashboardMetricsQuery {
  period?: QuickPeriod;
  startDate?: string;
  endDate?: string;
  employeeId?: string;
}

export async function getDashboardMetrics(query: DashboardMetricsQuery): Promise<DashboardMetrics> {
  const { data } = await apiClient.get<DashboardMetrics>("/dashboard/metrics", {
    params: {
      period: query.period,
      start_date: query.startDate,
      end_date: query.endDate,
      employee_id: query.employeeId,
    },
  });
  return data;
}

export async function getFluxoDia(date?: string): Promise<FluxoDoDiaResponse> {
  const { data } = await apiClient.get<FluxoDoDiaResponse>("/dashboard/fluxo-dia", {
    params: date ? { date } : undefined,
  });
  return data;
}

// --- lavagens (base histórica) ---

export interface ImportarLavagensResponse {
  linhas_novas: number;
  linhas_existentes: number;
  erros: string[];
}

export async function importarLavagens(arquivo: File): Promise<ImportarLavagensResponse> {
  const formData = new FormData();
  formData.append("arquivo", arquivo);
  const { data } = await apiClient.post<ImportarLavagensResponse>("/lavagens/importar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export interface LavagensKpisQuery {
  area: KpiArea;
  period?: QuickPeriod;
  startDate?: string;
  endDate?: string;
}

export async function getLavagensKpis(query: LavagensKpisQuery): Promise<DashboardKpiResponse> {
  const { data } = await apiClient.get<DashboardKpiResponse>("/lavagens/kpis", {
    params: {
      area: query.area,
      period: query.period,
      start_date: query.startDate,
      end_date: query.endDate,
    },
  });
  return data;
}
