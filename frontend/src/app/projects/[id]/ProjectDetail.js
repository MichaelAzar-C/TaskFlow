"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, getToken } from "@/lib/api";
import { useRequireAuth } from "@/lib/useRequireAuth";
import TaskItem from "@/components/TaskItem";

// The dot matches the status colours used across the app
const COLUMNS = [
  { status: "todo", label: "To do", dot: "bg-slate-400" },
  { status: "in-progress", label: "In progress", dot: "bg-amber-500" },
  { status: "done", label: "Done", dot: "bg-brand" },
];

export default function ProjectDetail({ id }) {
  useRequireAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) return;

    const load = async () => {
      try {
        const [projectData, tasksData] = await Promise.all([
          apiFetch(`/projects/${id}`),
          apiFetch("/tasks"),
        ]);
        setProject(projectData);
        setTasks(tasksData.filter((t) => t.project?._id === id));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  if (loading) {
    return <main className="mx-auto max-w-4xl px-6 py-20">Loading...</main>;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-20">
        <p className="alert-error" role="alert">{error}</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-block text-sm text-slate-500 hover:text-brand"
        >
          ← Back to dashboard
        </Link>
      </main>
    );
  }

  const done = tasks.filter((task) => task.status === "done").length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/dashboard" className="text-sm text-slate-500 hover:text-brand">
        ← Back to dashboard
      </Link>

      <h1 className="mt-4 text-3xl font-bold break-words">{project.name}</h1>
      {project.description && (
        <p className="mt-2 break-words text-slate-600">{project.description}</p>
      )}

      <div className="card mt-6">
        <div className="h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <div className="h-full bg-brand" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-sm text-slate-500">
          {tasks.length === 0
            ? "No tasks yet"
            : `${done} of ${tasks.length} tasks done (${percent}%)`}
        </p>
      </div>

      <div className="mt-6 grid items-start gap-4 md:grid-cols-3">
        {COLUMNS.map(({ status, label, dot }) => {
          const group = tasks.filter((task) => task.status === status);

          return (
            <section key={status} className="rounded-xl border border-slate-200 bg-slate-100 p-3">
              <h2 className="flex items-center gap-2 px-1 py-1 font-semibold">
                <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden="true" />
                {label}
                <span className="font-normal text-slate-500">({group.length})</span>
              </h2>

              {group.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">Nothing here.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {group.map((task) => (
                    <TaskItem key={task._id} task={task} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}
