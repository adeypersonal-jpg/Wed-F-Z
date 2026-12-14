import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient, hasAdminClientConfig } from "@/lib/supabase/admin";

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!hasAdminClientConfig()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi (SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const supabase = createAdminClient();
  const { error } = await supabase.from("rsvp").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
