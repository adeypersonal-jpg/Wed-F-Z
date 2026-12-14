"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Link2, Copy, Check, Trash2, MessageCircle, Loader2 } from "lucide-react";
import type { GuestLink } from "@/lib/supabase/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { generateWhatsAppMessage } from "@/lib/utils";

interface GuestLinkGeneratorProps {
  guestLinks: GuestLink[];
  onChanged: () => Promise<void>;
}

function buildUrl(name: string) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/?to=${encodeURIComponent(name.trim()).replace(/%20/g, "+")}`;
}

async function copyText(text: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
  toast.success(successMessage);
}

export function GuestLinkGenerator({ guestLinks, onChanged }: GuestLinkGeneratorProps) {
  const [name, setName] = useState("");
  const [copiedId, setCopiedId] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const draftUrl = name.trim() ? buildUrl(name) : "";

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/guest-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body.error || "Gagal menyimpan link tamu.");
        return;
      }
      setName("");
      toast.success("Link tamu disimpan.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteLink(id: string) {
    if (!window.confirm("Hapus link tamu ini dari daftar?")) return;
    try {
      const res = await fetch("/api/admin/guest-links", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || "Gagal menghapus link tamu.");
        return;
      }
      toast.success("Link tamu dihapus.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    }
  }

  async function handleCopy(id: string, text: string) {
    await copyText(text, "Tersalin ke papan klip.");
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(""), 2000);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addLink} className="space-y-4 rounded-xl border border-border-light bg-creamy-oat p-4">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <Input
            label="Nama Tamu"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            required
          />
          <Button type="submit" disabled={busy || !name.trim()}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
            Buat Link
          </Button>
        </div>

        {draftUrl && (
          <div className="rounded-lg border border-matcha-sage/30 bg-white px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Pratinjau Link</p>
            <p className="mt-1 break-all font-mono text-sm text-deep-matcha">{draftUrl}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => handleCopy("draft-link", draftUrl)}>
                {copiedId === "draft-link" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                Salin Link
              </Button>
              <a
                href={generateWhatsAppMessage(name.trim(), draftUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:brightness-95"
              >
                <MessageCircle className="h-4 w-4" />
                Kirim via WhatsApp
              </a>
            </div>
          </div>
        )}
      </form>

      <div className="space-y-3">
        {guestLinks.map((link) => {
          const url = buildUrl(link.name);
          return (
            <div key={link.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border-light bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text-primary">{link.name}</p>
                <p className="truncate font-mono text-xs text-text-muted">{url}</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => handleCopy(link.id, url)}>
                {copiedId === link.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                Salin
              </Button>
              <a
                href={generateWhatsAppMessage(link.name, url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:brightness-95"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <Button type="button" variant="ghost" size="sm" onClick={() => deleteLink(link.id)} aria-label="Hapus link tamu" className="text-error hover:text-error">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
        {guestLinks.length === 0 && (
          <p className="rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-6 text-center text-sm text-text-muted">
            Belum ada link tamu tersimpan. Link tetap bisa dibagikan langsung dari formulir di atas tanpa disimpan.
          </p>
        )}
      </div>
    </div>
  );
}
