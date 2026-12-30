"use client";
import { useCallback, useEffect, useState } from "react";

export async function send<T = unknown>(method: string, url: string, data?: unknown): Promise<T> {
  const res = await fetch(url, { method, ...(data === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(data) }) });
  const answer = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(answer.error ?? `The server answered ${res.status}`);
  return answer as T;
}

/** Loads an address of the API, again whenever the address changes */
export function useApi<T>(url: string) {
  const [data, setData] = useState<T | null>(null), [error, setError] = useState(""), [turn, setTurn] = useState(0);
  useEffect(() => {
    let current = true;
    send<T>("GET", url).then((d) => { if (current) { setData(d); setError(""); } }, (e: Error) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [url, turn]);
  return { data, error, reload: useCallback(() => setTurn((t) => t + 1), []) };
}
