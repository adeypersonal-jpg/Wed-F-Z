import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient, hasAdminClientConfig } from "@/lib/supabase/admin";

function notConfigured() {
  return NextResponse.json(
    { error: "Supabase belum dikonfigurasi (SUPABASE_SERVICE_ROLE_KEY)." },
    { status: 503 }
  );
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!hasAdminClientConfig()) return notConfigured();

  const body = await request.json().catch(() => ({}));
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("shipping_addresses")
    .insert({
      name: String(body.name ?? "").trim(),
      address: String(body.address ?? "").trim(),
      phone: String(body.phone ?? "").trim(),
      is_default: false,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ address: data });
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!hasAdminClientConfig()) return notConfigured();

  const body = await request.json().catch(() => ({}));
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const supabase = createAdminClient();
  const { error } = await supabase.from("shipping_addresses").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
