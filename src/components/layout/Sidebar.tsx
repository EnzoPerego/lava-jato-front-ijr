import { NavLink } from "react-router-dom";
import logo from "../../assets/logo.png";
import { useAuth } from "../../hooks/useAuth";
import "./Sidebar.css";

export function Sidebar() {
  const { user } = useAuth();

  return (
    <nav className="sidebar" aria-label="Navegação principal">
      <div className="sidebar__brand">
        <img src={logo} alt="Lava-Rápido Nogueira" className="sidebar__logo" />
      </div>
      <ul className="sidebar__nav">
        <li>
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "sidebar__link sidebar__link--active" : "sidebar__link")}>
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/lancamentos" className={({ isActive }) => (isActive ? "sidebar__link sidebar__link--active" : "sidebar__link")}>
            Lançar dados
          </NavLink>
        </li>
        {user?.role === "admin" && (
          <li>
            <NavLink to="/usuarios" className={({ isActive }) => (isActive ? "sidebar__link sidebar__link--active" : "sidebar__link")}>
              Usuários
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}
