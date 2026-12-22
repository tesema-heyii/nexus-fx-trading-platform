"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export function AuthForm({ register = false }: { register?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    const values = new FormData(event.currentTarget);
    const payload = {
      email: String(values.get("email") ?? ""),
      password: String(values.get("password") ?? ""),
      ...(register
        ? { displayName: String(values.get("displayName") ?? "") }
        : {}),
    };
    try {
      const response = await fetch(
        `/api/v1/auth/${register ? "register" : "login"}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json()) as {
        data?: { emailConfirmationRequired?: boolean };
        error?: { message?: string };
      };
      if (!response.ok)
        throw new Error(
          result.error?.message ?? "Authentication request failed.",
        );
      if (register && result.data?.emailConfirmationRequired) {
        setMessage("Check your email to confirm your account, then sign in.");
      } else {
        router.replace("/dashboard");
      }
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Authentication request failed.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="auth-form" onSubmit={submit}>
      {register && (
        <label>
          Full name
          <input
            name="displayName"
            placeholder="Your name"
            required
            autoComplete="name"
            maxLength={80}
          />
        </label>
      )}
      <label>
        Email address
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          autoComplete="email"
          maxLength={254}
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          placeholder={
            register ? "At least 10 characters" : "Enter your password"
          }
          required
          minLength={register ? 10 : 1}
          maxLength={128}
          autoComplete={register ? "new-password" : "current-password"}
        />
      </label>
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="auth-success" role="status">
          {message}
        </p>
      )}
      <button className="primary-button" disabled={pending}>
        {pending ? "Please wait…" : register ? "Create account" : "Sign in"}{" "}
        <ArrowUpRight size={15} />
      </button>
    </form>
  );
}

export function RecoveryForm({ update = false }: { update?: boolean }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setPending(true);
    const values = new FormData(event.currentTarget);
    const body = update
      ? { password: String(values.get("password") ?? "") }
      : { email: String(values.get("email") ?? "") };
    try {
      const response = await fetch(
        `/api/v1/auth/password/${update ? "update" : "recovery"}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const result = (await response.json()) as {
        data?: { message?: string };
        error?: { message?: string };
      };
      if (!response.ok)
        throw new Error(result.error?.message ?? "Request failed.");
      setMessage(
        result.data?.message ??
          (update
            ? "Password updated. You can sign in now."
            : "If the account exists, check your email for recovery instructions."),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Request failed.");
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="auth-form" onSubmit={submit}>
      <label>
        {update ? "New password" : "Email address"}
        <input
          name={update ? "password" : "email"}
          type={update ? "password" : "email"}
          required
          minLength={update ? 10 : undefined}
          maxLength={update ? 128 : 254}
          autoComplete={update ? "new-password" : "email"}
        />
      </label>
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="auth-success" role="status">
          {message}
        </p>
      )}
      <button className="primary-button" disabled={pending}>
        {pending
          ? "Please wait…"
          : update
            ? "Update password"
            : "Send recovery email"}
        <ArrowUpRight size={15} />
      </button>
    </form>
  );
}
