import { Suspense } from "react";
import { LoginForm } from "./form";

export default function LoginPage() {
  return (
    <main className="narrow">
      <h1>Sign in</h1>
      <Suspense><LoginForm /></Suspense>
    </main>
  );
}
