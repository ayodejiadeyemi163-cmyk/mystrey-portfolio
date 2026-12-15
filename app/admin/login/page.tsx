"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured yet. Add the keys in Vercel, then try again.");
      return;
    }
    setBusy(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (signInError) {
      setError("That email and password did not match.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  };

  return (
    <main className="admin-main" style={{ maxWidth: 420, paddingTop: 64 }}>
      <p style={{ letterSpacing: ".18em", fontSize: 12, color: "var(--muted)", margin: 0 }}>MYSTREY</p>
      <h1 style={{ fontSize: 30, letterSpacing: "-.02em", margin: "6px 0 18px" }}>Owner login</h1>

      {!configured ? (
        <p className="admin-card" style={{ fontSize: 14 }}>
          Supabase keys are missing. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
          SUPABASE_SERVICE_ROLE_KEY and ADMIN_EMAIL, then reload this page.
        </p>
      ) : null}

      <form onSubmit={submit}>
        <label className="admin-label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          className="admin-input"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <label className="admin-label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          className="admin-input"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <p aria-live="polite" style={{ color: "#b3261e", minHeight: 20, fontSize: 13 }}>
          {error}
        </p>
        <button type="submit" className="admin-btn primary" disabled={busy} style={{ height: 42, width: "100%" }}>
          {busy ? "Signing in" : "Sign in"}
        </button>
      </form>
      <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 20 }}>
        The owner account is created in the Supabase dashboard. Sign-ups are off.
      </p>
    </main>
  );
}
