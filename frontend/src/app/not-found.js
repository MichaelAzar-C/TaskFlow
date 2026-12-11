import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-20 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-4 text-slate-600">That page doesn&apos;t exist.</p>
      <Link
        href="/"
        className="btn btn-primary mt-8"
      >
        Back to home
      </Link>
    </main>
  );
}