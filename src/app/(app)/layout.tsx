import Link from "next/link";
import type { ReactNode } from "react";
import { SignOut } from "@/components/sign-out";
import { getSession } from "@/lib/session";

const SELLER = [["/dashboard", "Dashboard"], ["/products", "Products"], ["/orders", "Orders"], ["/customers", "Customers"], ["/coupons", "Coupons"], ["/settings", "Settings"], ["/help", "Help"]];
const ADMIN = [["/admin/users", "Users"], ["/admin/shops", "Shops"], ["/settings", "Settings"]];

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  return (
    <>
      <header className="top">
        <strong>BazaarDesk</strong>
        <nav aria-label="Main">
          {(session?.role === "ADMIN" ? ADMIN : SELLER).map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <SignOut />
      </header>
      <main>{children}</main>
      <footer>Need a hand? {process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@bazaardesk.example"}</footer>
    </>
  );
}
