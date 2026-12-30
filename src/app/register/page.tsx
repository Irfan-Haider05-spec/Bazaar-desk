"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { send } from "@/lib/client";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await send("POST", "/api/auth/register", Object.fromEntries(new FormData(e.currentTarget)));
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <h1>Open your shop</h1>
      <form className="card" onSubmit={submit}>
        {error && <p className="error" role="alert">{error}</p>}
        <label>Your name<input name="name" autoComplete="name" required /></label>
        <label>Shop name<input name="shopName" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <button disabled={busy}>Create account</button>
        <p>Already a seller? <Link href="/login">Sign in</Link></p>
      </form>
    </main>
  );
}
