export const metadata = {
  title: "About",
  description:
    "What TaskFlow is, and how it was built during the Compu-Vision Full-Stack Web Development Internship.",
};

const parts = [
  { title: "Public site", body: "Next.js. Sign up and follow the projects and tasks assigned to you." },
  { title: "Admin dashboard", body: "React. Administrators manage users, projects and tasks." },
  { title: "API and database", body: "Node.js, Express and MongoDB, secured with JWT and user roles." },
];

export default function About() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">About TaskFlow</h1>
      <p className="mt-4 text-slate-600">
        A project and task management platform built during the Compu-Vision internship.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {parts.map((part) => (
          <section key={part.title} className="card">
            <h2 className="font-semibold">{part.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{part.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
