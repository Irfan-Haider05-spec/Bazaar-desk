"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { send } from "@/lib/client";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "/dashboard";
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await send("POST", "/api/auth/login", { email: form.get("email"), password: form.get("password") });
      window.location.href = next;
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      {error && <p className="error" role="alert">{error}</p>}
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={busy}>Sign in</button>
      <p>New here? <Link href="/register">Open your shop</Link></p>
    </form>
  );
}
