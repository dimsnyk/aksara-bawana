
"use client";

import { useEffect, useState } from "react";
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
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [branding, setBranding] = useState({
    logoUrl: "",
    backgroundUrl: "",
  });

  useEffect(() => {
    async function loadBranding() {
      const { data, error } = await supabase
        .from("site_content")
        .select("content")
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Gagal memuat branding:", error.message);
        return;
      }

      const content = data?.content || {};

      setBranding({
        logoUrl: content.logo_url || "",
        backgroundUrl: content.hero_background || "",
      });
    }

    loadBranding();
  }, []);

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

    router.replace("/admin/dashboard");
  }

  const loginStyle = branding.backgroundUrl
    ? {
        backgroundImage: `linear-gradient(rgba(35, 10, 18, 0.58), rgba(35, 10, 18, 0.68)), url("${branding.backgroundUrl}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }
    : {};

  return (
    <main className="admin-login" style={loginStyle}>
      <div className="admin-decoration admin-decoration-one" />
      <div className="admin-decoration admin-decoration-two" />

      <a href="/" className="admin-back">
        <span>←</span> Kembali ke Website
      </a>

      <div className="admin-login-card">
        <div className="admin-login-heading">
          <div
            className={`admin-brand-mark ${
              branding.logoUrl ? "has-image" : ""
            }`}
          >
            {branding.logoUrl ? (
              <img
                src={branding.logoUrl}
                alt="Logo Aksara Bawana"
                className="admin-brand-logo"
              />
            ) : (
              "A."
            )}
          </div>

          <span className="admin-eyebrow">
            AKSARA BAWANA
          </span>

          <h1>
            Welcome <span>Back.</span>
          </h1>

          <p className="admin-description">
            Masuk ke ruang kerja administrator untuk mengelola
            informasi dan konten Aksara Bawana.
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="admin-field">
            <label htmlFor="email">Email Administrator</label>
            <input
              id="email"
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="password">Password</label>

            <div className="admin-password-wrap">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
              >
                {showPassword ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-error">
              <span>!</span>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="admin-login-submit"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
            <span>{loading ? "..." : "↗"}</span>
          </button>
        </form>

        <div className="admin-security">
          <span>✳</span>
          Secure Administrator Access
        </div>
      </div>

      <div className="admin-login-footer">
        © {new Date().getFullYear()} Aksara Bawana. All rights reserved.
      </div>
    </main>
  );
}
