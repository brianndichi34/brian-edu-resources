"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "We could not create your account. Please try again.");
        return;
      }

      router.push("/login?registered=1");
    } catch {
      setError("The registration service is unavailable. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Join the learning community"
      title="Create your account"
      description="Save your orders, access your downloads and keep your teaching resources close."
      footer={<>Already have an account? <Link href="/login" className="auth-link">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="auth-form">
        {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
        <div className="auth-form-grid">
          <label className="auth-field auth-field-wide">
            <span>Full name</span>
            <input required value={form.name} autoComplete="name" placeholder="e.g. Amina Wanjiku" onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="auth-field auth-field-wide">
            <span>Email address</span>
            <input type="email" required value={form.email} autoComplete="email" placeholder="you@example.com" onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="auth-field">
            <span>Phone <small>optional</small></span>
            <input type="tel" value={form.phone} autoComplete="tel" placeholder="07XX XXX XXX" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className="auth-field">
            <span>Password</span>
            <input type="password" required minLength={8} value={form.password} autoComplete="new-password" placeholder="8+ characters" onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </label>
        </div>
        <p className="auth-helper">Use at least 8 characters. Your account is protected with secure password hashing.</p>
        <button type="submit" disabled={loading} className="auth-submit">{loading ? "Creating your account…" : "Create account"}<span aria-hidden="true">→</span></button>
      </form>
    </AuthShell>
  );
}
