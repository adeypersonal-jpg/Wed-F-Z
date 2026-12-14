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

  const { data: lastRow } = await supabase
    .from("gift_accounts")
    .select("display_order")
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("gift_accounts")
    .insert({
      bank_name: String(body.bank_name ?? "").trim(),
      account_name: String(body.account_name ?? "").trim(),
      account_number: String(body.account_number ?? "").trim(),
      type: body.type === "ewallet" ? "ewallet" : "bank",
      is_active: true,
      display_order: (lastRow?.display_order ?? 0) + 1,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ gift: data });
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  if (!hasAdminClientConfig()) return notConfigured();

  const body = await request.json().catch(() => ({}));
  const id = String(body?.id ?? "");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  const supabase = createAdminClient();
  const { error } = await supabase.from("gift_accounts").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
