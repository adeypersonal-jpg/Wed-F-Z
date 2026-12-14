import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/**
 * Server-only PIN authentication for /admin.
 * The PIN itself is never stored in the cookie — only a SHA-256 token
 * derived from the configured PIN is issued (httpOnly cookie).
 */

export const ADMIN_COOKIE = "wedding_admin_auth";

function getExpectedPin() {
  const pin = process.env.ADMIN_PIN?.trim();
  if (pin) return pin;
  // Dev-only fallback so the panel works out of the box locally.
  // In production ADMIN_PIN must be set, otherwise login is denied.
  return process.env.NODE_ENV !== "production" ? "123456" : "";
}

function getAuthToken() {
  const pin = getExpectedPin();
  if (!pin) return "";
  return createHash("sha256").update(`wedding-admin:${pin}`).digest("hex");
}

export function verifyPin(pin: string) {
  const expected = getExpectedPin();
  return Boolean(expected) && pin.trim() === expected;
}

export async function isAdminAuthenticated() {
  const token = getAuthToken();
  if (!token) return false;
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE)?.value === token;
}

export async function setAdminCookie() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, getAuthToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearAdminCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

/**
 * Guard helper for admin API route handlers.
 * Returns a 401 response when the request is not authenticated.
 */
export async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Sesi admin berakhir. Silakan login kembali." },
      { status: 401 }
    );
  }
  return null;
}
