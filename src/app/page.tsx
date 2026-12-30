import Link from "next/link";

const ORGANIZATION = { "@context": "https://schema.org", "@type": "Organization", name: "BazaarDesk" };

export default function Home() {
  return (
    <main className="landing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION) }} />
      <h1>Run your shop from one desk</h1>
      <p>Orders, stock, customers and coupons for small shops.</p>
      <p className="row">
        <Link className="button" href="/register">Open your shop</Link>
        <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}
