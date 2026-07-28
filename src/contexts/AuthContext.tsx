import { createContext, useEffect, useState, type ReactNode } from "react";
import { clearToken, getMe, getStoredToken, login as loginRequest, storeToken } from "../services/api";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function hydrateFromStoredToken() {
      const token = getStoredToken();
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        const currentUser = await getMe();
        setUser(currentUser);
      } catch {
        clearToken();
      } finally {
        setIsLoading(false);
      }
    }
    hydrateFromStoredToken();
  }, []);

  async function login(email: string, password: string) {
    const result = await loginRequest(email, password);
    storeToken(result.access_token);
    setUser({
      id: result.user_id,
      name: result.name,
      email: result.email,
      role: result.role,
      active: true,
      created_at: "",
    });
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
