"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2, Plus, Loader2, Landmark, Smartphone } from "lucide-react";
import type { GiftAccount, ShippingAddress } from "@/lib/supabase/types";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface GiftManagerProps {
  gifts: GiftAccount[];
  addresses: ShippingAddress[];
  onChanged: () => Promise<void>;
}

export function GiftManager({ gifts, addresses, onChanged }: GiftManagerProps) {
  const [giftForm, setGiftForm] = useState({ bank_name: "", account_name: "", account_number: "", type: "bank" as "bank" | "ewallet" });
  const [addressForm, setAddressForm] = useState({ name: "", address: "", phone: "" });
  const [busy, setBusy] = useState(false);

  async function addGift(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(giftForm),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body.error || "Gagal menambah rekening.");
        return;
      }
      setGiftForm({ bank_name: "", account_name: "", account_number: "", type: "bank" });
      toast.success("Rekening berhasil ditambahkan.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteGift(id: string) {
    if (!window.confirm("Hapus rekening ini dari undangan?")) return;
    try {
      const res = await fetch("/api/admin/gifts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || "Gagal menghapus rekening.");
        return;
      }
      toast.success("Rekening dihapus.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    }
  }

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressForm),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body.error || "Gagal menambah alamat.");
        return;
      }
      setAddressForm({ name: "", address: "", phone: "" });
      toast.success("Alamat pengiriman kado ditambahkan.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteAddress(id: string) {
    if (!window.confirm("Hapus alamat pengiriman ini?")) return;
    try {
      const res = await fetch("/api/admin/addresses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        toast.error(body.error || "Gagal menghapus alamat.");
        return;
      }
      toast.success("Alamat dihapus.");
      await onChanged();
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    }
  }

  return (
    <div className="space-y-10">
      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Rekening & E-Wallet</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {gifts.map((gift) => (
            <div key={gift.id} className="flex items-start justify-between gap-3 rounded-xl border border-border-light bg-creamy-oat p-4">
              <div>
                <p className="flex items-center gap-2 font-semibold text-text-primary">
                  {gift.type === "ewallet" ? <Smartphone className="h-4 w-4 text-berry" /> : <Landmark className="h-4 w-4 text-deep-matcha" />}
                  {gift.bank_name}
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${gift.type === "ewallet" ? "bg-berry/10 text-berry" : "bg-matcha-sage/15 text-deep-matcha"}`}>
                    {gift.type === "ewallet" ? "E-Wallet" : "Bank"}
                  </span>
                </p>
                <p className="mt-1 font-mono text-sm text-text-secondary">{gift.account_number}</p>
                <p className="text-sm text-text-muted">a.n. {gift.account_name}</p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => deleteGift(gift.id)} aria-label="Hapus rekening" className="text-error hover:text-error">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {gifts.length === 0 && (
            <p className="rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-6 text-center text-sm text-text-muted sm:col-span-2">
              Belum ada rekening. Tambahkan lewat formulir di bawah.
            </p>
          )}
        </div>

        <form onSubmit={addGift} className="mt-6 grid gap-4 rounded-xl border border-border-light bg-white p-4 md:grid-cols-2">
          <Input label="Nama Bank / E-Wallet" value={giftForm.bank_name} onChange={(e) => setGiftForm({ ...giftForm, bank_name: e.target.value })} placeholder="BCA / OVO / DANA" required />
          <Input label="Jenis" value={giftForm.type === "bank" ? "Bank" : "E-Wallet"} readOnly />
          <div className="flex gap-2 md:col-span-2">
            <Button type="button" variant={giftForm.type === "bank" ? "primary" : "secondary"} size="sm" onClick={() => setGiftForm({ ...giftForm, type: "bank" })}>
              Bank
            </Button>
            <Button type="button" variant={giftForm.type === "ewallet" ? "accent" : "secondary"} size="sm" onClick={() => setGiftForm({ ...giftForm, type: "ewallet" })}>
              E-Wallet
            </Button>
          </div>
          <Input label="Nama Pemilik" value={giftForm.account_name} onChange={(e) => setGiftForm({ ...giftForm, account_name: e.target.value })} placeholder="Nama sesuai rekening" required />
          <Input label="Nomor Rekening / HP" value={giftForm.account_number} onChange={(e) => setGiftForm({ ...giftForm, account_number: e.target.value })} placeholder="1234567890" required />
          <div className="md:col-span-2">
            <Button type="submit" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Tambah Rekening
            </Button>
          </div>
        </form>
      </section>

      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Alamat Pengiriman Kado</h3>
        <div className="mt-4 space-y-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="flex items-start justify-between gap-3 rounded-xl border border-border-light bg-creamy-oat p-4">
              <div>
                <p className="font-semibold text-text-primary">
                  {addr.name}
                  {addr.is_default && <span className="ml-2 rounded-full bg-matcha-sage/15 px-2 py-0.5 text-xs font-medium text-deep-matcha">Utama</span>}
                </p>
                <p className="mt-1 text-sm text-text-secondary">{addr.address}</p>
                <p className="text-sm text-text-muted">Telp: {addr.phone}</p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => deleteAddress(addr.id)} aria-label="Hapus alamat" className="text-error hover:text-error">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {addresses.length === 0 && (
            <p className="rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-6 text-center text-sm text-text-muted">
              Belum ada alamat kado. Tambahkan lewat formulir di bawah.
            </p>
          )}
        </div>

        <form onSubmit={addAddress} className="mt-6 space-y-4 rounded-xl border border-border-light bg-white p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Nama Penerima / Label" value={addressForm.name} onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })} placeholder="Rumah Mempelai" required />
            <Input label="Nomor Telepon" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} placeholder="08xxxxxxxxxx" required />
          </div>
          <Textarea label="Alamat Lengkap" value={addressForm.address} onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })} required />
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Tambah Alamat Kado
          </Button>
        </form>
      </section>
    </div>
  );
}
