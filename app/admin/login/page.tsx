
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Giriş başarısız.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Bağlantı hatası oluştu.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#171717] flex items-center justify-center p-5">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white rounded-2xl p-8 shadow-xl"
      >
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Demir Konaklama
        </h1>
        <p className="text-gray-500 mb-8">Yönetici Paneli Girişi</p>

        <label className="block text-sm font-medium mb-2">
          Kullanıcı adı
        </label>
        <input
          className="w-full border rounded-lg p-3 mb-5 text-gray-900"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />

        <label className="block text-sm font-medium mb-2">
          Şifre
        </label>
        <input
          type="password"
          className="w-full border rounded-lg p-3 mb-5 text-gray-900"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="text-red-600 text-sm mb-4">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#b38a45] text-white rounded-lg p-3 font-semibold disabled:opacity-50"
        >
          {loading ? "Kontrol ediliyor..." : "Giriş Yap"}
        </button>
      </form>
    </main>
  );
}
