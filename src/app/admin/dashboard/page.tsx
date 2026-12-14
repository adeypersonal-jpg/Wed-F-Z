"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Image as ImageIcon,
  Heart,
  Gift,
  Link2,
  MessageSquareText,
  LogOut,
  Loader2,
  AlertTriangle,
  ExternalLink,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import type { WeddingData, GalleryImage, GiftAccount, ShippingAddress, Rsvp, GuestLink } from "@/lib/supabase/types";
import { Button } from "@/components/ui/Button";
import { BotanicalOrnament } from "@/components/ui/BotanicalOrnament";
import { PhotoUpload } from "@/components/admin/PhotoUpload";
import { WeddingDataEditor } from "@/components/admin/WeddingDataEditor";
import { GiftManager } from "@/components/admin/GiftManager";
import { GuestLinkGenerator } from "@/components/admin/GuestLinkGenerator";
import { RsvpMonitor } from "@/components/admin/RsvpMonitor";

type TabId = "data" | "photos" | "gifts" | "links" | "rsvp";

interface AdminPayload {
  weddingData: WeddingData | null;
  galleryImages: GalleryImage[];
  giftAccounts: GiftAccount[];
  shippingAddresses: ShippingAddress[];
  rsvps: Rsvp[];
  guestLinks: GuestLink[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("data");
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/data", { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/admin");
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Gagal memuat data admin.");
        setLoading(false);
        return;
      }
      setData(body as AdminPayload);
      setError("");
      setLoading(false);
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi lalu muat ulang halaman.");
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin");
  }

  const galleryReloadRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedLoadData = useCallback(() => {
    if (galleryReloadRef.current) clearTimeout(galleryReloadRef.current);
    galleryReloadRef.current = setTimeout(() => loadData(), 400);
  }, [loadData]);

  async function handlePhotoUploaded(url: string, field: "cover_photo_url" | "bride_photo_url" | "groom_photo_url") {
    if (!data?.weddingData) return;
    const previous = data;
    const updated = { ...data.weddingData, [field]: url };
    // Update optimistically so the preview swaps instantly instead of waiting for the PUT round-trip.
    setData({ ...data, weddingData: updated });
    try {
      const res = await fetch("/api/admin/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setData(previous);
        toast.error(body.error || "Foto terunggah, tetapi gagal memperbarui data.");
        return;
      }
      toast.success("Foto berhasil diperbarui.");
      await loadData();
    } catch {
      setData(previous);
      toast.error("Tidak dapat terhubung ke server.");
    }
  }

  async function removeGalleryImage(image: GalleryImage) {
    if (!window.confirm("Hapus foto galeri ini?")) return;
    try {
      const res = await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: image.url }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || "Gagal menghapus foto.");
        return;
      }
      toast.success("Foto galeri dihapus.");
      await loadData();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    }
  }

  const tabs: { id: TabId; label: string; icon: typeof Heart }[] = [
    { id: "data", label: "Data Pernikahan", icon: Heart },
    { id: "photos", label: "Foto", icon: ImageIcon },
    { id: "gifts", label: "Amplop Digital", icon: Gift },
    { id: "links", label: "Link Tamu", icon: Link2 },
    { id: "rsvp", label: "RSVP & Ucapan", icon: MessageSquareText },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <Loader2 className="h-9 w-9 animate-spin text-matcha-sage" />
        <p className="text-sm text-text-secondary">Memuat panel admin...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-border-light bg-white p-8 text-center shadow-medium">
          <AlertTriangle className="mx-auto h-10 w-10 text-berry" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-deep-matcha">Data Belum Tersedia</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">{error}</p>
          <p className="mt-3 text-xs leading-relaxed text-text-muted">
            Pastikan proyek Supabase sudah dibuat, file <code className="rounded bg-creamy-oat-dark px-1">supabase-schema.sql</code> sudah
            dijalankan, dan variabel <code className="rounded bg-creamy-oat-dark px-1">SUPABASE_SERVICE_ROLE_KEY</code> sudah terisi di{" "}
            <code className="rounded bg-creamy-oat-dark px-1">.env.local</code>.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button onClick={loadData}>Coba Lagi</Button>
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Keluar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const wedding = data.weddingData;

  return (
    <div className="relative mx-auto w-full max-w-6xl px-4 pb-20 pt-6 sm:px-6">
      <BotanicalOrnament variant="mixed" size="lg" className="pointer-events-none absolute -left-8 top-0 scale-[1.9] opacity-20" />

      {/* Header */}
      <header className="relative mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-light bg-white px-5 py-4 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-deep-matcha text-text-on-matcha">
            <LayoutDashboard className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight text-deep-matcha">Panel Admin</h1>
            <p className="text-xs text-text-secondary">
              {wedding ? `${wedding.bride_nickname} & ${wedding.groom_nickname}` : "Undangan Matcha Strawberry"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-creamy-oat-dark px-4 py-2 text-sm font-medium text-text-primary transition hover:bg-matcha-sage/20"
          >
            <ExternalLink className="h-4 w-4" /> Lihat Undangan
          </a>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Keluar
          </Button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
              tab === t.id
                ? "bg-deep-matcha text-text-on-matcha shadow-soft"
                : "border border-border-medium bg-white text-text-secondary hover:border-matcha-sage hover:text-deep-matcha"
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {t.id === "rsvp" && data.rsvps.length > 0 && (
              <span className="rounded-full bg-berry px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {data.rsvps.length}
              </span>
            )}
          </button>
        ))}
      </nav>

      <AnimatePresence mode="wait">
        <motion.main
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-border-light bg-white p-5 shadow-soft sm:p-8"
        >
          {tab === "data" && wedding && (
            <WeddingDataEditor initialData={wedding} onSaved={async () => loadData()} />
          )}

          {tab === "data" && !wedding && (
            <div className="rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-10 text-center">
              <p className="font-display text-xl font-semibold text-deep-matcha">Belum Ada Data Pernikahan</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
                Jalankan file <code className="rounded bg-white px-1 py-0.5">supabase-schema.sql</code> di SQL Editor Supabase
                agar baris data contoh terisi, lalu muat ulang halaman ini.
              </p>
              <Button className="mt-5" onClick={loadData}>
                Muat Ulang
              </Button>
            </div>
          )}

          {tab === "photos" && (
            <div className="space-y-10">
              <section>
                <h3 className="font-display text-2xl font-semibold text-deep-matcha">Foto Utama</h3>
                <div className="mt-4 grid gap-6 md:grid-cols-3">
                  <PhotoUpload
                    label="Foto Sampul"
                    kind="cover"
                    currentUrl={wedding?.cover_photo_url || undefined}
                    onUploaded={(url) => handlePhotoUploaded(url, "cover_photo_url")}
                    onRemoved={() => handlePhotoUploaded("", "cover_photo_url")}
                  />
                  <PhotoUpload
                    label="Foto Mempelai Wanita"
                    kind="bride"
                    currentUrl={wedding?.bride_photo_url || undefined}
                    onUploaded={(url) => handlePhotoUploaded(url, "bride_photo_url")}
                    onRemoved={() => handlePhotoUploaded("", "bride_photo_url")}
                  />
                  <PhotoUpload
                    label="Foto Mempelai Pria"
                    kind="groom"
                    currentUrl={wedding?.groom_photo_url || undefined}
                    onUploaded={(url) => handlePhotoUploaded(url, "groom_photo_url")}
                    onRemoved={() => handlePhotoUploaded("", "groom_photo_url")}
                  />
                </div>
              </section>

              <section>
                <h3 className="font-display text-2xl font-semibold text-deep-matcha">Galeri Prewedding</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  Unggah satu atau banyak foto sekaligus. Foto langsung tampil di halaman publik.
                </p>
                <div className="mt-4 grid gap-6 md:grid-cols-[320px_1fr]">
                  <PhotoUpload
                    label="Tambah Foto Galeri"
                    kind="gallery"
                    multiple
                    onUploaded={async () => debouncedLoadData()}
                  />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {data.galleryImages.map((img) => (
                      <div key={img.id} className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-border-light bg-creamy-oat-dark">
                        <Image src={img.url} alt={img.alt} fill className="object-cover" unoptimized />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(img)}
                          aria-label="Hapus foto galeri"
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-error text-white opacity-0 shadow-medium transition-opacity group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {data.galleryImages.length === 0 && (
                      <p className="col-span-full rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-8 text-center text-sm text-text-muted">
                        Galeri masih kosong.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>
          )}

          {tab === "gifts" && (
            <GiftManager gifts={data.giftAccounts} addresses={data.shippingAddresses} onChanged={loadData} />
          )}

          {tab === "links" && <GuestLinkGenerator guestLinks={data.guestLinks} onChanged={loadData} />}

          {tab === "rsvp" && <RsvpMonitor rsvps={data.rsvps} onChanged={loadData} />}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
