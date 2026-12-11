import { useState, useEffect } from "react";
import api from "../api/axios";

const emptyForm = { name: "", email: "", password: "", role: "member" };

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save user");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (user) => {
    setEditingId(user._id);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await api.delete(`/users/${id}`);
      setError("");
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete user");
    }
  };

  return (
    <div>
      <h2>Users</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: 30 }}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={setField("name")}
          required
          style={{ padding: 8, marginRight: 8 }}
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={setField("email")}
          required
          style={{ padding: 8, marginRight: 8, width: 220 }}
        />
        <input
          type="password"
          placeholder={editingId ? "New password (optional)" : "Password"}
          value={form.password}
          onChange={setField("password")}
          required={!editingId}
          autoComplete="new-password"
          style={{ padding: 8, marginRight: 8, width: 200 }}
        />
        <select value={form.role} onChange={setField("role")} style={{ padding: 8, marginRight: 8 }}>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" disabled={saving} style={{ padding: 8 }}>
          {saving ? "Saving..." : editingId ? "Update" : "Add user"}
        </button>
        {editingId && (
          <button type="button" onClick={resetForm} style={{ padding: 8, marginLeft: 8 }}>
            Cancel
          </button>
        )}
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : users.length === 0 ? (
        <p>No users to show.</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ background: "#eee", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Email</th>
              <th style={{ padding: 8 }}>Role</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: 8 }}>{u.name}</td>
                <td style={{ padding: 8 }}>{u.email}</td>
                <td style={{ padding: 8 }}>{u.role}</td>
                <td style={{ padding: 8 }}>
                  <button onClick={() => startEdit(u)} style={{ marginRight: 8 }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(u._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Users;
