"use client";

import { useEffect, useState } from "react";
import { apiFetch, getToken } from "@/lib/api";
import { useRequireAuth } from "@/lib/useRequireAuth";
import ProjectCard from "@/components/ProjectCard";

export default function DashboardPage() {
  useRequireAuth();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) return;

    const load = async () => {
      try {
        const [projectsData, tasksData] = await Promise.all([
          apiFetch("/projects"),
          apiFetch("/tasks"),
        ]);
        setProjects(projectsData);
        setTasks(tasksData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-6 py-20 text-slate-500">Loading...</main>;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-20">
        <p className="alert-error" role="alert">{error}</p>
      </main>
    );
  }

  const count = (status) => tasks.filter((t) => t.status === status).length;
  const stats = [
    { label: "Projects", value: projects.length },
    { label: "To do", value: count("todo") },
    { label: "In progress", value: count("in-progress") },
    { label: "Done", value: count("done") },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">Your projects</h1>

      {projects.length === 0 ? (
        <div className="card mt-8 text-center">
          <p className="font-semibold">No projects yet</p>
          <p className="mt-1 text-sm text-slate-600">
            They will appear here once an admin assigns one to you.
          </p>
        </div>
      ) : (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="card flex flex-col-reverse p-4">
                <dt className="text-sm text-slate-500">{s.label}</dt>
                <dd className="text-3xl font-bold">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                tasks={tasks.filter((t) => t.project?._id === project._id)}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
