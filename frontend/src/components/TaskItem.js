export default function TaskItem({ task }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="font-semibold break-words">{task.title}</p>
      {task.description && (
        <p className="mt-1 text-sm break-words text-slate-600">{task.description}</p>
      )}
    </li>
  );
}
