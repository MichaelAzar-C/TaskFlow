import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import StatusBadge from "../components/StatusBadge";

function StatCard({ label, value, to }) {
  return (
    <Link to={to} className="card stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </Link>
  );
}

function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [projectsRes, tasksRes] = await Promise.all([
          api.get("/projects"),
          api.get("/tasks"),
        ]);
        setProjects(projectsRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const countByStatus = (status) => tasks.filter((t) => t.status === status).length;

  if (loading) return <p className="empty">Loading...</p>;
  if (error) return <p className="alert error" role="alert">{error}</p>;

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-sub">An overview of every project and task.</p>

      <div className="stats">
        <StatCard label="Projects" value={projects.length} to="/projects" />
        <StatCard label="Tasks" value={tasks.length} to="/tasks" />
        <StatCard label="To do" value={countByStatus("todo")} to="/tasks" />
        <StatCard label="In progress" value={countByStatus("in-progress")} to="/tasks" />
        <StatCard label="Done" value={countByStatus("done")} to="/tasks" />
      </div>

      <section className="card">
        <h2>Recent tasks</h2>
        {tasks.length === 0 ? (
          <p className="empty">No tasks yet.</p>
        ) : (
          <table className="table">
            <tbody>
              {tasks.slice(-5).reverse().map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.title}</strong></td>
                  <td data-label="Project">{t.project?.name || "—"}</td>
                  <td><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default Dashboard;