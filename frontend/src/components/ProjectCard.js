import Link from "next/link";

export default function ProjectCard({ project, tasks }) {
  const done = tasks.filter((t) => t.status === "done").length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <Link
      href={`/projects/${project._id}`}
      className="card block transition hover:border-brand hover:shadow-md"
    >
      <h2 className="text-xl font-semibold">{project.name}</h2>
      {project.description && (
        <p className="mt-1 text-sm text-slate-600">{project.description}</p>
      )}
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        <div className="h-full bg-brand" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-sm text-slate-500">
        {tasks.length === 0
          ? "No tasks yet"
          : `${done} of ${tasks.length} tasks done (${percent}%)`}
      </p>
    </Link>
  );
}
