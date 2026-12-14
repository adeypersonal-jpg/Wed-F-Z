"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, KeyRound, ShieldCheck, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { BotanicalOrnament } from "@/components/ui/BotanicalOrnament";

export default function AdminLoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  // If already authenticated, jump straight to the dashboard.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/data", { cache: "no-store" });
        if (res.ok && !cancelled) {
          router.replace("/admin/dashboard");
          return;
        }
      } catch {
        // not logged in — stay on the login form
      }
      if (!cancelled) setChecking(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Login gagal. Coba lagi.");
        setLoading(false);
        return;
      }
      router.replace("/admin/dashboard");
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-matcha-sage" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <BotanicalOrnament variant="mixed" size="lg" className="absolute -left-10 -top-10 scale-[2.2] opacity-30" />
      <BotanicalOrnament variant="mixed" size="lg" className="absolute -bottom-10 -right-10 rotate-180 scale-[2.2] opacity-30" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md rounded-2xl border border-border-light bg-white p-8 shadow-medium"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-deep-matcha text-text-on-matcha">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-deep-matcha">Panel Admin</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Masuk dengan PIN mempelai untuk mengelola undangan tanpa menyentuh kode.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="PIN Admin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            placeholder="Masukkan PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            icon={<KeyRound className="h-5 w-5" />}
            error={error || undefined}
            required
          />
          <Button type="submit" size="lg" className="w-full" disabled={loading || !pin}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
            {loading ? "Memeriksa..." : "Masuk Dashboard"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-text-muted">
          PIN diatur lewat variabel lingkungan <code className="rounded bg-creamy-oat-dark px-1 py-0.5">ADMIN_PIN</code>.
          Mode pengembangan memakai PIN bawaan <span className="font-semibold">123456</span> bila variabel belum diset.
        </p>
      </motion.div>
    </div>
  );
}
