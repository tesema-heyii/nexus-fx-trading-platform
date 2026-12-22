import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
export default function LoginPage() {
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
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to your workspace</h1>
        <p className="subtle">
          Access your market analysis and paper trading tools.
        </p>
        <AuthForm />
        <div className="forgot-link">
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        <p className="auth-note">
          Sign in uses Supabase Auth. A configured Supabase project is required.
        </p>
        <div className="auth-switch">
          New to Nexus FX? <Link href="/register">Create an account</Link>
        </div>
      </section>
      <p className="auth-footer">
        Market analysis and paper trading only · No real money execution
      </p>
    </main>
  );
}
