import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecoveryForm } from "@/components/auth-form";

export default function ForgotPasswordPage() {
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
        <h1>Reset your password</h1>
        <p className="subtle">
          Enter the account email and we’ll send a recovery link if it exists.
        </p>
        <RecoveryForm />
      </section>
      <p className="auth-footer">
        Market analysis and paper trading only · No real money execution
      </p>
    </main>
  );
}
