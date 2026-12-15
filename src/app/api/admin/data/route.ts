import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminClient, hasAdminClientConfig } from "@/lib/supabase/admin";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!hasAdminClientConfig()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi (SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  const supabase = createAdminClient();

  const [weddingRes, galleryRes, giftsRes, addressesRes, rsvpRes, guestLinksRes] =
    await Promise.all([
      supabase
        .from("wedding_data")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle(),
      supabase.from("gallery_images").select("*").order("display_order", { ascending: true }),
      supabase.from("gift_accounts").select("*").order("display_order", { ascending: true }),
      supabase.from("shipping_addresses").select("*"),
      supabase.from("rsvp").select("*").order("created_at", { ascending: false }),
      supabase.from("guest_links").select("*").order("created_at", { ascending: false }),
    ]);

  const error =
    weddingRes.error ??
    galleryRes.error ??
    giftsRes.error ??
    addressesRes.error ??
    rsvpRes.error ??
    guestLinksRes.error;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    weddingData: weddingRes.data,
    galleryImages: galleryRes.data ?? [],
    giftAccounts: giftsRes.data ?? [],
    shippingAddresses: addressesRes.data ?? [],
    rsvps: rsvpRes.data ?? [],
    guestLinks: guestLinksRes.data ?? [],
  });
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!hasAdminClientConfig()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi (SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const supabase = createAdminClient();

  // Update the single wedding_data row.
  const { data: existing } = await supabase
    .from("wedding_data")
    .select("id")
    .limit(1)
    .maybeSingle();

  const allowedFields = [
    "bride_name", "bride_nickname", "bride_father", "bride_mother",
    "groom_name", "groom_nickname", "groom_father", "groom_mother",
    "quote", "quote_author",
    "akad_date", "akad_time", "akad_location", "akad_address", "akad_maps_link",
    "reception_date", "reception_time", "reception_location", "reception_address", "reception_maps_link",
    "love_story", "cover_photo_url", "bride_photo_url", "groom_photo_url", "background_music_url",
  ] as const;

  const payload: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) payload[field] = body[field];
  }

  let weddingData;
  if (existing?.id) {
    const { data, error } = await supabase
      .from("wedding_data")
      .update(payload)
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    weddingData = data;
  } else {
    const { data, error } = await supabase
      .from("wedding_data")
      .insert(payload)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    weddingData = data;
  }

  return NextResponse.json({ weddingData });
}
