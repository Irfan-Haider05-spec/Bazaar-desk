"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Failed } from "@/components/ui";
import { useApi } from "@/lib/client";
import { rupees } from "@/lib/format";

interface Summary { sales: number; orders: number; products: number; low: number; customers: number }

export default function DashboardPage() {
  const router = useRouter();
  const { data: me, error } = useApi<{ user: { role: string } }>("/api/me");
  useEffect(() => { if (me?.user.role === "ADMIN") router.replace("/admin/users"); }, [me, router]);
  if (error) return <Failed message={error} />;
  if (!me || me.user.role === "ADMIN") return <p>Loading…</p>;
  return <Numbers />;
}

function Numbers() {
  const { data, error } = useApi<{ summary: Summary }>("/api/dashboard");
  return (
    <>
      <h1>Dashboard</h1>
      <Failed message={error} />
      {data && (
        <dl className="numbers">
          <div><dt>Sales this month</dt><dd>{rupees(data.summary.sales)}</dd></div>
          <div><dt>Orders this month</dt><dd>{data.summary.orders}</dd></div>
          <div><dt>Products</dt><dd>{data.summary.products}</dd></div>
          <div><dt>Low stock</dt><dd>{data.summary.low}</dd></div>
          <div><dt>Customers</dt><dd>{data.summary.customers}</dd></div>
        </dl>
      )}
    </>
  );
}
