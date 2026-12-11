import { useState, useEffect } from "react";
import api from "../api/axios";
import Alerts, { useNotice } from "../components/Alerts";

const emptyForm = { name: "", email: "", password: "", role: "member" };

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useNotice();

  // form state
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users");
      setUsers(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const setField = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // A password is required for new users, optional when editing
    if ((!editingId || form.password) && form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setSaving(true);
    setError("");

    const body = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
    };
    if (form.password) body.password = form.password;

    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, body);
      } else {
        await api.post("/users", body);
      }
      setNotice(editingId ? "User updated" : "User added");
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save user");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (user) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setEditingId(user._id);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await api.delete(`/users/${id}`);
      setNotice("User deleted");
      setError("");
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete user");
    }
  };

  return (
    <div>
      <h1 className="page-title">Users</h1>
      <p className="page-sub">Admins can manage everything. Members can only view their own work.</p>

      <Alerts error={error} notice={notice} />

      <section className="card">
        <h2>{editingId ? "Edit user" : "New user"}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field">
            Name
            <input value={form.name} onChange={setField("name")} required />
          </label>
          <label className="field">
            Email
            <input type="email" value={form.email} onChange={setField("email")} required />
          </label>
          <label className="field">
            {editingId ? "New password (optional)" : "Password (8+ characters)"}
            <input
              type="password"
              value={form.password}
              onChange={setField("password")}
              required={!editingId}
              autoComplete="new-password"
            />
          </label>
          <label className="field">
            Role
            <select value={form.role} onChange={setField("role")}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <div className="actions">
            <button type="submit" disabled={saving} className="btn primary">
              {saving ? "Saving..." : editingId ? "Save changes" : "Add user"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>All users ({users.length})</h2>
        {loading ? (
          <p className="empty">Loading...</p>
        ) : users.length === 0 ? (
          <p className="empty">No users to show.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Role"><span className={`badge ${u.role}`}>{u.role}</span></td>
                  <td>
                    <div className="actions">
                      <button onClick={() => startEdit(u)} className="btn small">Edit</button>
                      <button onClick={() => handleDelete(u._id)} className="btn small danger">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default Users;
