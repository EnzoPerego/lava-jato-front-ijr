import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Table } from "../../components/ui/Table";
import { createUser, deactivateUser, listUsers, resetUserPassword } from "../../services/api";
import type { User, UserRole } from "../../types";
import { formatDateBR } from "../../utils/format";
import "./UsersPage.css";

const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Administrador",
  funcionario: "Funcionário",
};

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("funcionario");
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadUsers() {
    const data = await listUsers();
    setUsers(data);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      const created = await createUser({ name, email, role });
      setNotice(
        `Usuário ${created.name} criado. Senha temporária: ${created.temporary_password} (repasse manualmente e peça para trocar no primeiro acesso).`,
      );
      setName("");
      setEmail("");
      setRole("funcionario");
      await loadUsers();
    } catch {
      setError("Não foi possível criar o usuário (verifique se o e-mail já está em uso).");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeactivate(userId: string) {
    await deactivateUser(userId);
    await loadUsers();
  }

  async function handleResetPassword(userId: string) {
    const result = await resetUserPassword(userId);
    setNotice(`Nova senha temporária: ${result.temporary_password} (repasse manualmente).`);
  }

  return (
    <div className="users-page">
      <h1 className="users-page__title">Usuários</h1>

      <Card>
        <form className="users-page__form" onSubmit={handleCreate}>
          <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input
            label="E-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Select label="Papel" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
            <option value="funcionario">Funcionário</option>
            <option value="admin">Administrador</option>
          </Select>
          <div className="users-page__actions">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Criando..." : "Criar usuário"}
            </Button>
          </div>
          {notice && <p className="users-page__message users-page__message--success">{notice}</p>}
          {error && <p className="users-page__message users-page__message--error">{error}</p>}
        </form>
      </Card>

      <Card>
        <Table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Papel</th>
              <th>Status</th>
              <th>Desde</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td data-label="Nome">{user.name}</td>
                <td data-label="E-mail">{user.email}</td>
                <td data-label="Papel">{ROLE_LABEL[user.role]}</td>
                <td data-label="Status">{user.active ? "Ativo" : "Inativo"}</td>
                <td data-label="Desde">{formatDateBR(user.created_at.slice(0, 10))}</td>
                <td className="users-page__row-actions">
                  <button type="button" className="users-page__link" onClick={() => handleResetPassword(user.id)}>
                    Resetar senha
                  </button>
                  {user.active && (
                    <button
                      type="button"
                      className="users-page__link users-page__link--danger"
                      onClick={() => handleDeactivate(user.id)}
                    >
                      Desativar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
