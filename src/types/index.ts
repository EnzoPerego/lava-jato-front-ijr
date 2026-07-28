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

export interface OperationalRecord {
  id: string;
  record_date: string;
  employee_id: string;
  clients_served: number;
  revenue: number;
  avg_service_time_minutes: number;
  satisfaction_score: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type PeriodFilter = "week" | "month";

export interface DailyPoint {
  date: string;
  clients_served: number;
  revenue: number;
}

export interface EmployeeProductivity {
  employee_id: string;
  employee_name: string;
  clients_served: number;
  days_worked: number;
  satisfaction_score: number | null;
}

export interface DashboardMetrics {
  start_date: string;
  end_date: string;
  clients_served: number;
  revenue: number;
  avg_service_time_minutes: number | null;
  satisfaction_score: number | null;
  daily_series: DailyPoint[];
  productivity: EmployeeProductivity[];
}
