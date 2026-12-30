"use client";
import { useState, type FormEvent } from "react";
import { Failed } from "@/components/ui";
import { send, useApi } from "@/lib/client";

export default function SettingsPage() {
  const { data, error, reload } = useApi<{ user: { name: string; email: string; phone: string | null; shop_name: string | null } }>("/api/me");
  const [failed, setFailed] = useState(""), [saved, setSaved] = useState("");

  const submit = (method: string, url: string) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setFailed("");
    setSaved("");
    try { await send(method, url, Object.fromEntries(new FormData(form))); setSaved("Saved"); reload(); } catch (err) { setFailed((err as Error).message); }
  };

  return (
    <>
      <h1>Settings</h1>
      <Failed message={error || failed} />
      {saved && <p role="status">{saved}</p>}
      {data && (
        <form className="card" onSubmit={submit("PATCH", "/api/me")}>
          <p>{data.user.email}{data.user.shop_name ? `, ${data.user.shop_name}` : ""}</p>
          <label>Name<input name="name" defaultValue={data.user.name} required /></label>
          <label>Phone<input name="phone" defaultValue={data.user.phone ?? ""} /></label>
          <button>Save</button>
        </form>
      )}
      <form className="card" onSubmit={submit("POST", "/api/me/password")}>
        <h2>Change password</h2>
        <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <button>Change</button>
      </form>
    </>
  );
}
