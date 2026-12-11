import Link from "next/link";

const features = [
  {
    title: "Organise by project",
    body: "Related work is grouped together, and you see only the projects assigned to you.",
  },
  {
    title: "Follow task status",
    body: "Tasks move from to do, to in progress, to done. See what's left at a glance.",
  },
  {
    title: "Secure by default",
    body: "Sign-in is required for your data, and only administrators can change it.",
  },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            Keep every project moving.
          </h1>
          <p className="mt-6 text-lg text-slate-600 md:text-xl">
            TaskFlow is a simple way to follow your projects and the tasks inside
            them — without the clutter of a full project suite.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="btn btn-primary"
            >
              Open dashboard
            </Link>
            <Link
              href="/about"
              className="btn btn-secondary"
            >
              Learn more
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-2xl font-bold">What it does</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="card border-t-4 border-t-brand"
              >
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h2 className="text-3xl font-bold">Ready to see your work?</h2>
        <p className="mt-4 text-slate-600">
          Create an account, and your projects appear here once an admin assigns them.
        </p>
                <Link
          href="/register"
          className="btn btn-primary mt-8"
        >
          Create your account
        </Link>
      </section>
    </main>
  );
}