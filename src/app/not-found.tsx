import Link from "next/link";

export default function NotFound() {
  return (
    <main className="landing">
      <h1>This page doesn't exist</h1>
      <p><Link href="/">Back to the start</Link></p>
    </main>
  );
}
