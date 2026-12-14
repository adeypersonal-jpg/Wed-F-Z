import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, hasAdminClientConfig } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const name = String(body.name ?? "").trim();
    const message = String(body.message ?? "").trim();
    const attendance = body.attendance;
    const guest_count = Number(body.guest_count);

    if (!name || name.length > 100) {
      return NextResponse.json({ error: "Nama wajib diisi (maks 100 karakter)." }, { status: 400 });
    }
    if (attendance !== "hadir" && attendance !== "tidak_hadir") {
      return NextResponse.json({ error: "Konfirmasi kehadiran tidak valid." }, { status: 400 });
    }
    if (!Number.isInteger(guest_count) || guest_count < 1 || guest_count > 10) {
      return NextResponse.json({ error: "Jumlah tamu harus antara 1 dan 10." }, { status: 400 });
    }
    if (!message || message.length > 500) {
      return NextResponse.json({ error: "Ucapan wajib diisi (maks 500 karakter)." }, { status: 400 });
    }
    if (!hasAdminClientConfig()) {
      return NextResponse.json({ error: "Server belum dikonfigurasi." }, { status: 503 });
    }

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("rsvp")
      .insert([{ name, attendance, guest_count, message }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan ucapan." }, { status: 500 });
  }
}
