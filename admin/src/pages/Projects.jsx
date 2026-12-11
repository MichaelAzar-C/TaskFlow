import { useState, useEffect } from "react";
import api from "../api/axios";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get("/projects");
      setProjects(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
    // Needed for the owner dropdown and column
    api
      .get("/users")
      .then((res) => setUsers(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load users"));
  }, []);

  const ownerName = (id) => users.find((u) => u._id === id)?.name || "Unknown";

  const resetForm = () => {
    setName("");
    setDescription("");
    setOwnerId("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      setError("Project name must be at least 3 characters");
      return;
    }

    setSaving(true);
    setError("");

    const body = { name: trimmedName, description: description.trim() };
    // Left empty, the API keeps the current owner (or uses you for a new project)
    if (ownerId) body.owner = ownerId;

    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, body);
      } else {
        await api.post("/projects", body);
      }
      resetForm();
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save project");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (project) => {
    setEditingId(project._id);
    setName(project.name);
    setDescription(project.description || "");
    setOwnerId(users.some((u) => u._id === project.owner) ? project.owner : "");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;

    try {
      await api.delete(`/projects/${id}`);
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete project");
    }
  };

  return (
    <div>
      <h2>Projects</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: 30 }}>
        <input
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={{ padding: 8, marginRight: 8 }}
        />
        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ padding: 8, marginRight: 8, width: 250 }}
        />
        <select
          aria-label="Owner"
          value={ownerId}
          onChange={(e) => setOwnerId(e.target.value)}
          style={{ padding: 8, marginRight: 8 }}
        >
          <option value="">{editingId ? "Keep current owner" : "Owner: me"}</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <button type="submit" disabled={saving} style={{ padding: 8 }}>
          {saving ? "Saving..." : editingId ? "Update" : "Add project"}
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
      ) : projects.length === 0 ? (
        <p>No projects yet. Create your first one above.</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ background: "#eee", textAlign: "left" }}>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Description</th>
              <th style={{ padding: 8 }}>Owner</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p._id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: 8 }}>{p.name}</td>
                <td style={{ padding: 8 }}>{p.description}</td>
                <td style={{ padding: 8 }}>{ownerName(p.owner)}</td>
                <td style={{ padding: 8 }}>
                  <button onClick={() => startEdit(p)} style={{ marginRight: 8 }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Projects;