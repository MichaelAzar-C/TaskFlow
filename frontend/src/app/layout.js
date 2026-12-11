import Link from "next/link";
import AuthNav from "@/components/AuthNav";
import MobileNav from "@/components/MobileNav";
import "./globals.css";

export const metadata = {
  title: {
    default: "TaskFlow — Project & Task Management",
    template: "%s — TaskFlow",
  },
  description:
    "Organise your projects, track your tasks, and keep your team moving. Built during the Compu-Vision internship.",
};

function Navbar() {
  return (
    <header className="sticky top-0 z-10 bg-navy text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xl font-bold text-white">
          TaskFlow
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/about" className="text-slate-300 hover:text-white">
            About
          </Link>
          <Link href="/dashboard" className="text-slate-300 hover:text-white">
            Dashboard
          </Link>
          <AuthNav />
        </div>

        {/* Mobile nav */}
        <MobileNav />
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-slate-500">
        <p>TaskFlow — built during the Compu-Vision Full-Stack Internship.</p>
        <p className="mt-1">Batroun, Lebanon</p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        
          <a href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>

        <Navbar />
        <div id="main" className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}