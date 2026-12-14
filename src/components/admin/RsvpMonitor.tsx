"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { Trash2, Users, UserCheck, UserX, MessageSquareText } from "lucide-react";
import type { Rsvp } from "@/lib/supabase/types";
import { Button } from "@/components/ui/Button";
import { formatDate, getInitials } from "@/lib/utils";

interface RsvpMonitorProps {
  rsvps: Rsvp[];
  onChanged: () => Promise<void>;
}

export function RsvpMonitor({ rsvps, onChanged }: RsvpMonitorProps) {
  const stats = useMemo(() => {
    const hadir = rsvps.filter((r) => r.attendance === "hadir");
    return {
      hadirCount: hadir.length,
      totalGuests: hadir.reduce((sum, r) => sum + (r.guest_count || 0), 0),
      tidakHadirCount: rsvps.length - hadir.length,
    };
  }, [rsvps]);

  async function deleteRsvp(id: string, name: string) {
    if (!window.confirm(`Hapus RSVP dari ${name}?`)) return;
    try {
      const res = await fetch("/api/admin/rsvp", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || "Gagal menghapus RSVP.");
        return;
      }
      toast.success("RSVP dihapus.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    }
  }

  const cards = [
    { label: "Konfirmasi Hadir", value: stats.hadirCount, icon: UserCheck, className: "bg-matcha-sage/15 text-deep-matcha" },
    { label: "Total Tamu Hadir", value: stats.totalGuests, icon: Users, className: "bg-berry/10 text-berry" },
    { label: "Berhalangan", value: stats.tidakHadirCount, icon: UserX, className: "bg-creamy-oat-dark text-text-secondary" },
    { label: "Total Ucapan", value: rsvps.length, icon: MessageSquareText, className: "bg-deep-matcha/10 text-deep-matcha" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-border-light bg-white p-4 shadow-soft">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${card.className}`}>
              <card.icon className="h-5 w-5" />
            </div>
            <p className="font-display text-3xl font-semibold text-text-primary">{card.value}</p>
            <p className="text-sm text-text-secondary">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {rsvps.map((rsvp) => (
          <div key={rsvp.id} className="flex items-start gap-3 rounded-xl border border-border-light bg-white p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-deep-matcha font-display text-base font-semibold text-text-on-matcha">
              {getInitials(rsvp.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-text-primary">{rsvp.name}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    rsvp.attendance === "hadir" ? "bg-matcha-sage/15 text-deep-matcha" : "bg-berry/10 text-berry"
                  }`}
                >
                  {rsvp.attendance === "hadir" ? `Hadir (${rsvp.guest_count} orang)` : "Berhalangan"}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">&ldquo;{rsvp.message}&rdquo;</p>
              <p className="mt-1 text-xs text-text-muted">{formatDate(rsvp.created_at)}</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => deleteRsvp(rsvp.id, rsvp.name)} aria-label="Hapus RSVP" className="text-error hover:text-error">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {rsvps.length === 0 && (
          <p className="rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-8 text-center text-sm text-text-muted">
            Belum ada RSVP masuk. Ucapan tamu akan muncul di sini secara real-time.
          </p>
        )}
      </div>
    </div>
  );
}
