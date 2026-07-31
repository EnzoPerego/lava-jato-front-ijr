import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { AgendaPage } from "../pages/Agenda/AgendaPage";
import { AtendimentosPage } from "../pages/Atendimentos/AtendimentosPage";
import { DashboardPage } from "../pages/Dashboard/DashboardPage";
import { ImportarBasePage } from "../pages/ImportarBase/ImportarBasePage";
import { LoginPage } from "../pages/Login/LoginPage";
import { PerguntasPage } from "../pages/Perguntas/PerguntasPage";
import { TiposLavagemPage } from "../pages/TiposLavagem/TiposLavagemPage";
import { UsersPage } from "../pages/Users/UsersPage";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/atendimentos" element={<AtendimentosPage />} />
        <Route path="/agenda" element={<AgendaPage />} />
        <Route path="/perguntas" element={<PerguntasPage />} />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tipos-lavagem"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <TiposLavagemPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/importar-base"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ImportarBasePage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
