import { NextRequest, NextResponse } from "next/server";
import { verifyPin, setAdminCookie } from "@/lib/admin-auth";

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 menit
const MAX_ATTEMPTS = 5;

type RateLimitEntry = { count: number; windowStart: number };
const rateLimitMap = new Map<string, RateLimitEntry>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

function checkRateLimit(ip: string): { retryAfter: number } | null {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return null;
  }
  entry.count++;
  if (entry.count > MAX_ATTEMPTS) {
    const retryAfter = Math.ceil((entry.windowStart + RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { retryAfter: Math.max(1, retryAfter) };
  }
  return null;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(ip);
  if (limit) {
    return NextResponse.json(
      { error: `Terlalu banyak percobaan login. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429 }
    );
  }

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
