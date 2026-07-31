// Os campos seguem exatamente o JSON retornado pela API (snake_case),
// evitando uma camada de tradução entre o wire format e os tipos.

export type UserRole = "admin" | "funcionario";

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthUser {
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  created_at: string;
}

export interface UserCreateResult extends User {
  temporary_password: string;
}

export type QuickPeriod = "day" | "week" | "month";

export interface DailyPoint {
  date: string;
  clients_served: number;
  revenue: number;
}

export interface EmployeeProductivity {
  employee_id: string;
  employee_name: string;
  clients_served: number;
  revenue: number;
}

export interface DashboardMetrics {
  start_date: string;
  end_date: string;
  clients_served: number;
  revenue: number;
  avg_service_time_minutes: number | null;
  daily_series: DailyPoint[];
  productivity: EmployeeProductivity[];
}

export interface TipoLavagem {
  id: string;
  nome: string;
  preco: number;
  ativo: boolean;
  created_at: string;
}

export type AtendimentoStatus = "em_andamento" | "concluido" | "cancelado";

export interface Atendimento {
  id: string;
  cliente_nome: string;
  cliente_email: string;
  cliente_telefone: string;
  veiculo_modelo: string;
  veiculo_placa: string;
  tipo_lavagem_id: string;
  tipo_lavagem_nome: string;
  valor: number;
  funcionario_id: string;
  funcionario_nome: string;
  status: AtendimentoStatus;
  termos_aceitos: boolean;
  itens_declarados: string | null;
  fotos_count: number;
  iniciado_em: string;
  concluido_em: string | null;
  duracao_minutos: number | null;
  observacoes: string | null;
  entrega_sem_cliente: boolean;
  entrega_confirmada: boolean;
}

export interface FluxoDoDiaResponse {
  date: string;
  atendimentos: Atendimento[];
  total_concluidos: number;
  total_em_andamento: number;
  esperado: number | null;
}

export interface ClienteSugestao {
  cliente_nome: string;
  cliente_email: string | null;
  cliente_telefone: string;
  veiculo_modelo: string;
  veiculo_placa: string;
}

export type AgendamentoStatus = "agendado" | "convertido" | "cancelado";

export interface Agendamento {
  id: string;
  cliente_nome: string;
  cliente_telefone: string;
  tipo_lavagem_id: string;
  tipo_lavagem_nome: string;
  data: string;
  horario: string;
  status: AgendamentoStatus;
  origem: string;
  atendimento_id: string | null;
  created_at: string;
}

export interface EstatisticasAgendamento {
  taxa_conversao: number | null;
  taxa_cancelamento: number | null;
  total_resolvidos: number;
}

export type KpiArea =
  | "eficiencia"
  | "financeiro"
  | "volume"
  | "satisfacao"
  | "produtividade"
  | "consumo";

export interface KpiCard {
  label: string;
  value: string;
  hint: string | null;
}

export interface KpiChartPoint {
  label: string;
  value: number;
}

export type KpiChartFormat = "number" | "currency" | "minutes" | "decimal";

export interface KpiChart {
  type: "line" | "bar";
  title: string;
  format: KpiChartFormat;
  points: KpiChartPoint[];
}

export interface DashboardKpiResponse {
  area: KpiArea;
  start_date: string;
  end_date: string;
  cards: KpiCard[];
  charts: KpiChart[];
}
