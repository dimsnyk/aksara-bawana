
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Email atau password tidak valid. Silakan coba lagi.");
      setLoading(false);
      return;
    }

    router.push("/admin/dashboard");
  }

  return (
    <main className="admin-login">
      <div className="admin-decoration admin-decoration-one" />
      <div className="admin-decoration admin-decoration-two" />

      <a href="/" className="admin-back">← Kembali ke Website</a>

      <div className="admin-login-card">
        <div className="admin-brand-mark">A.</div>

        <div className="admin-eyebrow">AKSARA BAWANA MANAGEMENT</div>

        <h1>Welcome <span>Back.</span></h1>

        <p className="admin-description">
          Masuk ke ruang administrator untuk mengelola
          konten dan informasi Aksara Bawana.
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email Administrator</label>
          <input
            id="email"
            type="email"
            placeholder="admin@aksarabawana.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <div className="admin-error">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Sedang masuk..." : "Masuk ke Dashboard"}
            <span>↗</span>
          </button>
        </form>

        <div className="admin-security">
          <span>✳</span> Secure Administrator Access
        </div>
      </div>

      <div className="admin-login-footer">
        © {new Date().getFullYear()} Aksara Bawana. All rights reserved.
      </div>
    </main>
  );
}
