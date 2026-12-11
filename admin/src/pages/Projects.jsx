import { useState, useEffect } from "react";
import api from "../api/axios";
import Alerts, { useNotice } from "../components/Alerts";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useNotice();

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
      setNotice(editingId ? "Project updated" : "Project added");
      resetForm();
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save project");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (project) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setEditingId(project._id);
    setName(project.name);
    setDescription(project.description || "");
    setOwnerId(users.some((u) => u._id === project.owner) ? project.owner : "");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project and all of its tasks?")) return;

    try {
      await api.delete(`/projects/${id}`);
      setError("");
      setNotice("Project deleted");
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete project");
    }
  };

  return (
    <div>
      <h1 className="page-title">Projects</h1>
      <p className="page-sub">Create projects and choose who they belong to.</p>

      <Alerts error={error} notice={notice} />

      <section className="card">
        <h2>{editingId ? "Edit project" : "New project"}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="field wide">
            Description
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label className="field">
            Owner
            <select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              <option value="">{editingId ? "Keep current owner" : "Me"}</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
          <div className="actions">
            <button type="submit" disabled={saving} className="btn primary">
              {saving ? "Saving..." : editingId ? "Save changes" : "Add project"}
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
        <h2>All projects ({projects.length})</h2>
        {loading ? (
          <p className="empty">Loading...</p>
        ) : projects.length === 0 ? (
          <p className="empty">No projects yet. Create your first one above.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Owner</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p._id}>
                  <td><strong>{p.name}</strong></td>
                  <td data-label="Description">{p.description || "—"}</td>
                  <td data-label="Owner">{ownerName(p.owner)}</td>
                  <td>
                    <div className="actions">
                      <button onClick={() => startEdit(p)} className="btn small">Edit</button>
                      <button onClick={() => handleDelete(p._id)} className="btn small danger">Delete</button>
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

export default Projects;