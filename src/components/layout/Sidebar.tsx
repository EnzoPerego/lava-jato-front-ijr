import { NavLink } from "react-router-dom";
import logo from "../../assets/logo.png";
import { useAuth } from "../../hooks/useAuth";
import "./Sidebar.css";

function linkClassName({ isActive }: { isActive: boolean }) {
  return isActive ? "sidebar__link sidebar__link--active" : "sidebar__link";
}

export function Sidebar() {
  const { user } = useAuth();

  return (
    <nav className="sidebar" aria-label="Navegação principal">
      <div className="sidebar__brand">
        <img src={logo} alt="Lava-Rápido Nogueira" className="sidebar__logo" />
      </div>

      <div className="sidebar__section">
        <span className="sidebar__section-title">Visão geral</span>
        <ul className="sidebar__nav">
          <li>
            <NavLink to="/dashboard" className={linkClassName}>
              Dashboard
            </NavLink>
          </li>
        </ul>
      </div>

      <div className="sidebar__section">
        <span className="sidebar__section-title">Operação</span>
        <ul className="sidebar__nav">
          <li>
            <NavLink to="/atendimentos" className={linkClassName}>
              Atendimentos
            </NavLink>
          </li>
          <li>
            <NavLink to="/agenda" className={linkClassName}>
              Agenda
            </NavLink>
          </li>
          <li>
            <NavLink to="/perguntas" className={linkClassName}>
              Perguntas
            </NavLink>
          </li>
        </ul>
      </div>

      {user?.role === "admin" && (
        <div className="sidebar__section">
          <span className="sidebar__section-title">Administração</span>
          <ul className="sidebar__nav">
            <li>
              <NavLink to="/usuarios" className={linkClassName}>
                Usuários
              </NavLink>
            </li>
            <li>
              <NavLink to="/tipos-lavagem" className={linkClassName}>
                Tipos de Lavagem
              </NavLink>
            </li>
            <li>
              <NavLink to="/importar-base" className={linkClassName}>
                Importar Base
              </NavLink>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
}
