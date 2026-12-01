"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

type Step = "request" | "complete";

type RegistrationForm = {
  email: string;
  temporaryPassword: string;
  name: string;
  phone: string;
  password: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("request");
  const [form, setForm] = useState<RegistrationForm>({ email: "", temporaryPassword: "", name: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field: keyof RegistrationForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "We could not send your temporary password.");
        return;
      }
      setStep("complete");
      setNotice("Check your email for the temporary password. It expires in 30 minutes.");
    } catch {
      setError("The registration service is unavailable. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleComplete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "We could not complete your account.");
        return;
      }
      router.push("/login?registered=1");
    } catch {
      setError("The registration service is unavailable. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const isComplete = step === "complete";

  return (
    <AuthShell
      eyebrow={isComplete ? "Step 2 · Make it yours" : "Step 1 · Get your access details"}
      title={isComplete ? "Complete your account" : "Start with your email"}
      description={isComplete ? "Enter the temporary password from your email, then choose the password you will use every day." : "We will send a one-time temporary password to your email before creating your learning portal account."}
      footer={<>Already have an account? <Link href="/login" className="auth-link">Sign in</Link></>}
    >
      {notice && <div className="auth-alert auth-alert-success" role="status">{notice}</div>}
      {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}

      {!isComplete ? (
        <form onSubmit={handleRequest} className="auth-form">
          <label className="auth-field">
            <span>Login email</span>
            <input type="email" required value={form.email} autoComplete="email" placeholder="you@example.com" onChange={(e) => updateField("email", e.target.value)} />
          </label>
          <div className="auth-process-note"><span className="auth-process-number">1</span><span>We send a temporary password to this inbox. Keep it private and use it once.</span></div>
          <button type="submit" disabled={loading} className="auth-submit">{loading ? "Sending temporary password…" : "Send me login details"}<span aria-hidden="true">→</span></button>
        </form>
      ) : (
        <form onSubmit={handleComplete} className="auth-form">
          <label className="auth-field">
            <span>Login email</span>
            <input type="email" required value={form.email} readOnly className="auth-readonly" />
          </label>
          <label className="auth-field">
            <span>Temporary password</span>
            <input type="text" required minLength={8} value={form.temporaryPassword} autoComplete="one-time-code" placeholder="Paste the password from your email" onChange={(e) => updateField("temporaryPassword", e.target.value)} />
          </label>
          <div className="auth-form-grid">
            <label className="auth-field auth-field-wide">
              <span>Full name</span>
              <input required value={form.name} autoComplete="name" placeholder="e.g. Amina Wanjiku" onChange={(e) => updateField("name", e.target.value)} />
            </label>
            <label className="auth-field">
              <span>Phone <small>optional</small></span>
              <input type="tel" value={form.phone} autoComplete="tel" placeholder="07XX XXX XXX" onChange={(e) => updateField("phone", e.target.value)} />
            </label>
            <label className="auth-field">
              <span>New password</span>
              <input type="password" required minLength={8} value={form.password} autoComplete="new-password" placeholder="8+ characters" onChange={(e) => updateField("password", e.target.value)} />
            </label>
          </div>
          <button type="submit" disabled={loading} className="auth-submit">{loading ? "Creating your account…" : "Create account"}<span aria-hidden="true">→</span></button>
          <button type="button" className="auth-back-button" onClick={() => { setStep("request"); setError(""); setNotice(""); }}>Use a different email</button>
        </form>
      )}
    </AuthShell>
  );
}
