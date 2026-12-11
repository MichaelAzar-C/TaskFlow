import { useState, useEffect } from "react";
import api from "../api/axios";
import StatusBadge, { STATUS_LABELS } from "../components/StatusBadge";
import Alerts, { useNotice } from "../components/Alerts";

const STATUSES = ["todo", "in-progress", "done"];

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useNotice();

  // form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [projectId, setProjectId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksRes, projectsRes] = await Promise.all([
        api.get("/tasks"),
        api.get("/projects"),
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus("todo");
    setProjectId("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      setError("Task title must be at least 3 characters");
      return;
    }

    if (!editingId && !projectId) {
      setError("Please select a project");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, {
          title: trimmedTitle,
          description: description.trim(),
          status,
        });
      } else {
        await api.post("/tasks", {
          title: trimmedTitle,
          description: description.trim(),
          status,
          project: projectId,
        });
      }
      setNotice(editingId ? "Task updated" : "Task added");
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (task) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setEditingId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setStatus(task.status);
    setProjectId(task.project?._id || "");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      await api.delete(`/tasks/${id}`);
      setError("");
      setNotice("Task deleted");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  };

  return (
    <div>
      <h1 className="page-title">Tasks</h1>
      <p className="page-sub">Every task belongs to a project.</p>

      <Alerts error={error} notice={notice} />

      {projects.length === 0 && !loading && (
        <p className="alert error">Create a project first — every task must belong to one.</p>
      )}

      <section className="card">
        <h2>{editingId ? "Edit task" : "New task"}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label className="field">
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="field wide">
            Description
            <input value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label className="field">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </label>
          {!editingId && (
            <label className="field">
              Project
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </label>
          )}
          <div className="actions">
            <button type="submit" disabled={saving} className="btn primary">
              {saving ? "Saving..." : editingId ? "Save changes" : "Add task"}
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
        <h2>All tasks ({tasks.length})</h2>
        {loading ? (
          <p className="empty">Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="empty">No tasks yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Project</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.title}</strong></td>
                  <td data-label="Project">{t.project?.name || "—"}</td>
                  <td data-label="Status"><StatusBadge status={t.status} /></td>
                  <td>
                    <div className="actions">
                      <button onClick={() => startEdit(t)} className="btn small">Edit</button>
                      <button onClick={() => handleDelete(t._id)} className="btn small danger">Delete</button>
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

export default Tasks;