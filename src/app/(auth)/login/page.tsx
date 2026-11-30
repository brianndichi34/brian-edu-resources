"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";

type Mode = "login" | "admin";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [setupAvailable, setSetupAvailable] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", setupKey: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((res) => res.json())
      .then((data: { available?: boolean }) => setSetupAvailable(Boolean(data.available)))
      .catch(() => setSetupAvailable(false));
    if (new URLSearchParams(window.location.search).get("registered") === "1") {
      setNotice("Account created successfully. You can sign in now.");
    }
  }, []);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const result = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      if (result?.error) {
        setError("The email or password does not match our records.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("We could not reach the sign-in service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminSetup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Admin setup could not be completed.");
        return;
      }
      setMode("login");
      setSetupAvailable(false);
      setNotice("Admin account created. Sign in with the new administrator details.");
      setForm((current) => ({ ...current, password: "", setupKey: "" }));
    } catch {
      setError("The admin setup service is unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isAdmin = mode === "admin";

  return (
    <AuthShell
      eyebrow={isAdmin ? "First-time portal setup" : "Welcome back"}
      title={isAdmin ? "Create the first admin" : "Sign in to continue"}
      description={isAdmin ? "Set up the first administrator for the learning resources portal. This option closes automatically after an admin exists." : "Access your orders, saved resources and secure downloads."}
      footer={isAdmin ? <>Already have admin details? <button type="button" className="auth-link auth-link-button" onClick={() => { setMode("login"); setError(""); }}>Return to sign in</button></> : <>No account yet? <Link href="/register" className="auth-link">Create one</Link></>}
    >
      <form onSubmit={isAdmin ? handleAdminSetup : handleLogin} className="auth-form">
        {notice && <div className="auth-alert auth-alert-success" role="status">{notice}</div>}
        {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}

        {isAdmin && (
          <label className="auth-field">
            <span>Administrator name</span>
            <input required value={form.name} autoComplete="name" placeholder="e.g. Kiwanja Ndege JSS Admin" onChange={(e) => updateField("name", e.target.value)} />
          </label>
        )}
        <label className="auth-field">
          <span>Email address</span>
          <input type="email" required value={form.email} autoComplete="email" placeholder={isAdmin ? "admin@your-school.org" : "you@example.com"} onChange={(e) => updateField("email", e.target.value)} />
        </label>
        <label className="auth-field">
          <span>Password</span>
          <input type="password" required minLength={8} value={form.password} autoComplete={isAdmin ? "new-password" : "current-password"} placeholder={isAdmin ? "Create a strong password" : "Enter your password"} onChange={(e) => updateField("password", e.target.value)} />
        </label>
        {isAdmin && (
          <label className="auth-field">
            <span>Setup key <small>if configured</small></span>
            <input type="password" value={form.setupKey} autoComplete="off" placeholder="Optional deployment setup key" onChange={(e) => updateField("setupKey", e.target.value)} />
          </label>
        )}
        <button type="submit" disabled={loading} className="auth-submit">{loading ? (isAdmin ? "Creating admin…" : "Signing you in…") : (isAdmin ? "Create admin account" : "Sign in securely")}<span aria-hidden="true">→</span></button>
      </form>

      {!isAdmin && setupAvailable && (
        <div className="admin-setup-callout">
          <div><strong>First-time portal setup</strong><span>No administrator has been created yet.</span></div>
          <button type="button" onClick={() => { setMode("admin"); setError(""); setNotice(""); }}>Set up admin <span aria-hidden="true">↗</span></button>
        </div>
      )}
    </AuthShell>
  );
}
