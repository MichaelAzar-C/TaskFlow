"use client";

import { useState } from "react";
import Link from "next/link";
import AuthNav from "./AuthNav";

export default function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        className="rounded p-2 text-2xl leading-none hover:bg-white/10"
      >
        {open ? "✕" : "☰"}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full border-t border-white/10 bg-navy px-6 py-4 shadow-lg">
          <div className="flex flex-col gap-4">
            <Link href="/about" onClick={() => setOpen(false)} className="text-slate-300">
              About
            </Link>
            <Link href="/dashboard" onClick={() => setOpen(false)} className="text-slate-300">
              Dashboard
            </Link>
            <div onClick={() => setOpen(false)}>
              <AuthNav />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}