import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecoveryForm } from "@/components/auth-form";

export default function ResetPasswordPage() {
  return (
    <main className="auth-layout">
      <Link className="auth-back" href="/login">
        <ArrowLeft size={15} /> Back to sign in
      </Link>
      <section className="auth-card">
        <Link className="brand" href="/">
          ◈{" "}
          <span>
            NEXUS<span className="brand-fx">FX</span>
          </span>
        </Link>
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1>Choose a new password</h1>
        <p className="subtle">
          Use at least 10 characters. This updates your Supabase Auth password.
        </p>
        <RecoveryForm update />
      </section>
      <p className="auth-footer">
        Market analysis and paper trading only · No real money execution
      </p>
    </main>
  );
}
