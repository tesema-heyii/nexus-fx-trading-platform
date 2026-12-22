import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
export default function RegisterPage() {
  return (
    <main className="auth-layout">
      <Link className="auth-back" href="/">
        <ArrowLeft size={15} /> Back to Nexus FX
      </Link>
      <section className="auth-card">
        <Link className="brand" href="/">
          ◈{" "}
          <span>
            NEXUS<span className="brand-fx">FX</span>
          </span>
        </Link>
        <p className="eyebrow">GET STARTED</p>
        <h1>Create your workspace</h1>
        <p className="subtle">
          Set up an account for analysis and paper trading.
        </p>
        <AuthForm register />
        <p className="auth-note">
          Registration uses Supabase Auth and may require email confirmation.
        </p>
        <div className="auth-switch">
          Already have an account? <Link href="/login">Sign in</Link>
        </div>
      </section>
      <p className="auth-footer">
        Market analysis and paper trading only · No real money execution
      </p>
    </main>
  );
}
