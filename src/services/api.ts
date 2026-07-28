import axios from "axios";
import type {
  DashboardMetrics,
  LoginResponse,
  OperationalRecord,
  PeriodFilter,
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

// --- operational records ---

export interface RecordPayload {
  record_date: string;
  clients_served: number;
  revenue: number;
  avg_service_time_minutes: number;
  satisfaction_score: number | null;
  notes: string | null;
}

export async function listRecords(
  period: PeriodFilter,
  employeeId?: string,
): Promise<OperationalRecord[]> {
  const { data } = await apiClient.get<OperationalRecord[]>("/records", {
    params: { period, employee_id: employeeId },
  });
  return data;
}

export async function createRecord(payload: RecordPayload): Promise<OperationalRecord> {
  const { data } = await apiClient.post<OperationalRecord>("/records", payload);
  return data;
}

export async function updateRecord(
  id: string,
  payload: Partial<RecordPayload>,
): Promise<OperationalRecord> {
  const { data } = await apiClient.put<OperationalRecord>(`/records/${id}`, payload);
  return data;
}

// --- dashboard ---

export async function getDashboardMetrics(period: PeriodFilter): Promise<DashboardMetrics> {
  const { data } = await apiClient.get<DashboardMetrics>("/dashboard/metrics", {
    params: { period },
  });
  return data;
}
