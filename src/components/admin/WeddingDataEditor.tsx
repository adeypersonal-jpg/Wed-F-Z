"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Save, Loader2 } from "lucide-react";
import type { WeddingData, LoveStoryItem } from "@/lib/supabase/types";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface WeddingDataEditorProps {
  initialData: WeddingData;
  onSaved: (data: WeddingData) => void;
}

function toLocalInputValue(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function WeddingDataEditor({ initialData, onSaved }: WeddingDataEditorProps) {
  const [form, setForm] = useState<WeddingData>(initialData);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof WeddingData>(key: K, value: WeddingData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateStory(id: string, patch: Partial<LoveStoryItem>) {
    setForm((prev) => ({
      ...prev,
      love_story: prev.love_story.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function addStory() {
    const nextOrder = (form.love_story?.length ?? 0) + 1;
    const item: LoveStoryItem = {
      id: `story-${Date.now()}`,
      date: "",
      title: "",
      description: "",
      icon: "heart",
      display_order: nextOrder,
    };
    setForm((prev) => ({ ...prev, love_story: [...(prev.love_story ?? []), item] }));
  }

  function removeStory(id: string) {
    setForm((prev) => ({
      ...prev,
      love_story: (prev.love_story ?? [])
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, display_order: idx + 1 })),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        akad_date: new Date(form.akad_date).toISOString(),
        reception_date: new Date(form.reception_date).toISOString(),
        love_story: [...(form.love_story ?? [])].sort((a, b) => a.display_order - b.display_order),
      };
      const res = await fetch("/api/admin/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(body.error || "Gagal menyimpan data.");
        return;
      }
      onSaved(body.weddingData as WeddingData);
      toast.success("Data pernikahan berhasil disimpan.");
    } catch {
      toast.error("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Mempelai */}
      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Data Mempelai</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Input label="Nama Lengkap Wanita" value={form.bride_name} onChange={(e) => set("bride_name", e.target.value)} required />
          <Input label="Panggilan Wanita" value={form.bride_nickname} onChange={(e) => set("bride_nickname", e.target.value)} required />
          <Input label="Ayah Mempelai Wanita" value={form.bride_father} onChange={(e) => set("bride_father", e.target.value)} required />
          <Input label="Ibu Mempelai Wanita" value={form.bride_mother} onChange={(e) => set("bride_mother", e.target.value)} required />
          <Input label="Nama Lengkap Pria" value={form.groom_name} onChange={(e) => set("groom_name", e.target.value)} required />
          <Input label="Panggilan Pria" value={form.groom_nickname} onChange={(e) => set("groom_nickname", e.target.value)} required />
          <Input label="Ayah Mempelai Pria" value={form.groom_father} onChange={(e) => set("groom_father", e.target.value)} required />
          <Input label="Ibu Mempelai Pria" value={form.groom_mother} onChange={(e) => set("groom_mother", e.target.value)} required />
        </div>
      </section>

      {/* Kutipan */}
      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Kutipan / Doa</h3>
        <div className="mt-4 space-y-4">
          <Textarea label="Kutipan Pernikahan" value={form.quote} onChange={(e) => set("quote", e.target.value)} required />
          <Input label="Sumber Kutipan (opsional)" value={form.quote_author ?? ""} onChange={(e) => set("quote_author", e.target.value)} placeholder="mis. QS. Ar-Rum: 21" />
        </div>
      </section>

      {/* Akad */}
      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Akad Nikah / Pemberkatan</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Input label="Tanggal & Jam Akad" type="datetime-local" value={toLocalInputValue(form.akad_date)} onChange={(e) => set("akad_date", e.target.value)} required />
          <Input label="Waktu Acara" value={form.akad_time} onChange={(e) => set("akad_time", e.target.value)} placeholder="08.00 - 09.00 WIB" required />
          <Input label="Nama Lokasi" value={form.akad_location} onChange={(e) => set("akad_location", e.target.value)} required />
          <Input label="Link Google Maps" value={form.akad_maps_link} onChange={(e) => set("akad_maps_link", e.target.value)} placeholder="https://maps.google.com/..." required />
          <div className="md:col-span-2">
            <Textarea label="Alamat Lengkap" value={form.akad_address} onChange={(e) => set("akad_address", e.target.value)} required />
          </div>
        </div>
      </section>

      {/* Resepsi */}
      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Resepsi Pernikahan</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Input label="Tanggal & Jam Resepsi" type="datetime-local" value={toLocalInputValue(form.reception_date)} onChange={(e) => set("reception_date", e.target.value)} required />
          <Input label="Waktu Acara" value={form.reception_time} onChange={(e) => set("reception_time", e.target.value)} placeholder="11.00 - 14.00 WIB" required />
          <Input label="Nama Lokasi" value={form.reception_location} onChange={(e) => set("reception_location", e.target.value)} required />
          <Input label="Link Google Maps" value={form.reception_maps_link} onChange={(e) => set("reception_maps_link", e.target.value)} placeholder="https://maps.google.com/..." required />
          <div className="md:col-span-2">
            <Textarea label="Alamat Lengkap" value={form.reception_address} onChange={(e) => set("reception_address", e.target.value)} required />
          </div>
        </div>
      </section>

      {/* Musik */}
      <section>
        <h3 className="font-display text-2xl font-semibold text-deep-matcha">Musik Latar</h3>
        <div className="mt-4">
          <Input
            label="URL Musik Latar (MP3)"
            value={form.background_music_url}
            onChange={(e) => set("background_music_url", e.target.value)}
            placeholder="/music/romantic-piano.mp3 atau https://..."
          />
          <p className="mt-2 text-xs text-text-muted">
            Kosongkan bila tidak ingin ada musik latar. File lokal dapat ditaruh di folder <code className="rounded bg-creamy-oat-dark px-1">public/music/</code>.
          </p>
        </div>
      </section>

      {/* Love Story */}
      <section>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-deep-matcha">Cerita Cinta</h3>
          <Button type="button" variant="outline" size="sm" onClick={addStory}>
            Tambah Babak
          </Button>
        </div>
        <div className="mt-4 space-y-4">
          {(form.love_story ?? []).map((item) => (
            <div key={item.id} className="space-y-3 rounded-xl border border-border-light bg-creamy-oat p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-deep-matcha text-sm font-semibold text-text-on-matcha">
                  {item.display_order}
                </span>
                <Input
                  label="Tahun / Tanggal"
                  value={item.date}
                  onChange={(e) => updateStory(item.id, { date: e.target.value })}
                  className="max-w-[180px]"
                />
                <Input
                  label="Ikon"
                  value={item.icon}
                  onChange={(e) => updateStory(item.id, { icon: e.target.value })}
                  className="max-w-[140px]"
                  placeholder="heart"
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => removeStory(item.id)} className="mt-6 text-error hover:text-error">
                  Hapus
                </Button>
              </div>
              <Input label="Judul Babak" value={item.title} onChange={(e) => updateStory(item.id, { title: e.target.value })} required />
              <Textarea label="Cerita" value={item.description} onChange={(e) => updateStory(item.id, { description: e.target.value })} required />
            </div>
          ))}
          {(form.love_story ?? []).length === 0 && (
            <p className="rounded-xl border border-dashed border-border-medium bg-creamy-oat px-4 py-6 text-center text-sm text-text-muted">
              Belum ada babak cerita cinta. Klik &quot;Tambah Babak&quot; untuk memulai.
            </p>
          )}
        </div>
      </section>

      <Button type="submit" size="lg" disabled={saving} className="w-full sm:w-auto">
        {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
        {saving ? "Menyimpan..." : "Simpan Data Pernikahan"}
      </Button>
    </form>
  );
}
