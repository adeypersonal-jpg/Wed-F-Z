import { NextRequest, NextResponse } from "next/server";
import { verifyPin, setAdminCookie } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  let pin = "";
  try {
    const body = await request.json();
    pin = String(body?.pin ?? "");
  } catch {
    return NextResponse.json({ error: "PIN tidak valid." }, { status: 400 });
  }

  if (!verifyPin(pin)) {
    return NextResponse.json(
      { error: "PIN salah. Periksa kembali PIN admin Anda." },
      { status: 401 }
    );
  }

  await setAdminCookie();
  return NextResponse.json({ ok: true });
}
