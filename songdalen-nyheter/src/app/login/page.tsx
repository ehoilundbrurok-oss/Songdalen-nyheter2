"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (
        !process.env.NEXT_PUBLIC_SUPABASE_URL ||
        !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ) {
        throw new Error("Supabase-innstillingene mangler.");
      }

      const db = createClient();

      const result = await Promise.race([
        db.auth.signInWithPassword({ email, password }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error("Tilkoblingen til Supabase tok for lang tid.")),
            12000
          )
        ),
      ]);

      if (result.error) {
        setError("Innlogging mislyktes. Kontroller e-post og passord.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Noe gikk galt under innloggingen."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="wrap" style={{ maxWidth: 480, padding: "55px 0" }}>
      <div className="panel">
        <div className="sectiontag">REDAKSJONELL TILGANG</div>
        <h1>Logg inn</h1>
        <p>Administrasjon av Songdalen Nyheter.</p>

        <form onSubmit={submit}>
          <div className="field">
            <label>E-post</label>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Passord</label>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="notice">{error}</div>}

          <button className="primary" disabled={busy}>
            {busy ? "Logger inn…" : "Logg inn"}
          </button>
        </form>
      </div>
    </main>
  );
}
