"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthNav() {
  const [loggedIn, setLoggedIn] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const check = () => setLoggedIn(!!localStorage.getItem("token"));

    check();

    window.addEventListener("auth-change", check);
    window.addEventListener("storage", check);

    return () => {
      window.removeEventListener("auth-change", check);
      window.removeEventListener("storage", check);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    window.dispatchEvent(new Event("auth-change"));
    router.push("/");
  };

  if (loggedIn === null) return <span className="inline-block w-20" />;

  if (loggedIn) {
    return (
      <button
        onClick={handleLogout}
        className="btn btn-on-navy"
      >
        Log out
      </button>
    );
  }

  return (
    <Link
      href="/login"
      className="btn btn-primary"
    >
      Log in
    </Link>
  );
}
