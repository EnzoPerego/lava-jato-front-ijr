import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";
import "./Header.css";

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrador",
  funcionario: "Funcionário",
};

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="header__user">
        <span className="header__name">{user?.name}</span>
        <span className="header__role">{user ? ROLE_LABEL[user.role] : ""}</span>
      </div>
      <Button variant="secondary" onClick={logout}>
        Sair
      </Button>
    </header>
  );
}
