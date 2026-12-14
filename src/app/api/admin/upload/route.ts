import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient, hasAdminClientConfig } from "@/lib/supabase/admin";

const BUCKET = "wedding-photos";

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!hasAdminClientConfig()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi (SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Form tidak valid." }, { status: 400 });
  }

  const file = formData.get("file");
  const kind = String(formData.get("kind") ?? "gallery");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "File harus berupa gambar." },
      { status: 400 }
    );
  }
  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 8 MB." },
      { status: 413 }
    );
  }

  const supabase = createAdminClient();
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const folder =
    kind === "cover" ? "cover" : kind === "bride" ? "bride" : kind === "groom" ? "groom" : "gallery";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const url = publicData.publicUrl;

  // Gallery uploads get a gallery_images row so the public page picks them up.
  if (kind === "gallery") {
    const { data: lastRow } = await supabase
      .from("gallery_images")
      .select("display_order")
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error: insertError } = await supabase.from("gallery_images").insert({
      url,
      alt: file.name.replace(/\.[^.]+$/, "") || "Foto galeri",
      display_order: (lastRow?.display_order ?? 0) + 1,
    });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ url, path });
}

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
  const url: string = String(body?.url ?? "");
  const pathFromUrl = url.split(`/${BUCKET}/`)[1];

  const supabase = createAdminClient();

  // Remove the gallery row (if any) that references this URL.
  await supabase.from("gallery_images").delete().eq("url", url);

  if (pathFromUrl) {
    const decoded = decodeURIComponent(pathFromUrl.split("?")[0]);
    await supabase.storage.from(BUCKET).remove([decoded]);
  }

  return NextResponse.json({ ok: true });
}
