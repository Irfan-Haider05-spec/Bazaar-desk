"use client";
import { send } from "@/lib/client";

export function SignOut() {
  return <button type="button" onClick={async () => { await send("POST", "/api/auth/logout"); window.location.href = "/login"; }}>Sign out</button>;
}
