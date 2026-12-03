import { cookies } from "next/headers";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { UserRole } from "@/types/database";

const SESSION_COOKIE = "remedu_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export interface SessionUser {
  id: string;
  name: string;
  phone: string;
  college_name: string | null;
  hsc_year: string | null;
  role: UserRole;
  is_blocked: boolean;
}

interface SessionTokenPayload {
  sub: string;
  role: UserRole;
  sid: string;
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET || "remedu-dev-fallback-secret-change-in-prod";
  return new TextEncoder().encode(secret);
}

function getAesKey(): Buffer {
  const secret = process.env.AUTH_SECRET || "remedu-dev-fallback-secret-change-in-prod";
  return createHash("sha256").update(secret).digest();
}

export function encryptAdminPassword(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getAesKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}.${tag.toString("hex")}.${encrypted.toString("hex")}`;
}

export function decryptAdminPassword(payload: string | null | undefined): string | null {
  if (!payload) return null;
  try {
    const [ivHex, tagHex, dataHex] = payload.split(".");
    if (!ivHex || !tagHex || !dataHex) return null;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      getAesKey(),
      Buffer.from(ivHex, "hex")
    );
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

/**
 * Normalizes Bangladeshi phone numbers (+8801..., 8801..., 01..., Bengali digits) -> 01XXXXXXXXX
 */
export function normalizeBdPhone(raw: string): string {
  const bnToEn: Record<string, string> = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };
  const ascii = raw
    .trim()
    .replace(/[০-৯]/g, (ch) => bnToEn[ch] ?? ch)
    .replace(/[\s\-()]/g, "");

  if (ascii.startsWith("+8801") && ascii.length === 14) {
    return ascii.slice(3);
  }
  if (ascii.startsWith("8801") && ascii.length === 13) {
    return ascii.slice(2);
  }
  return ascii;
}

export function isValidBdPhone(phone: string): boolean {
  return /^01[3-9]\d{8}$/.test(phone);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionCookie(
  userId: string,
  role: UserRole,
  sessionId: string
): Promise<void> {
  const token = await new SignJWT({ role, sid: sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getJwtSecret());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<{
  user: SessionUser | null;
  sessionInvalidated?: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { user: null };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return { user: null };

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.sub;
    const tokenSid = (payload as unknown as SessionTokenPayload).sid;
    if (!userId) return { user: null };

    const supabase = getSupabaseAdmin();
    const [{ data: user }, { data: settings }] = await Promise.all([
      supabase
        .from("users")
        .select(
          "id, name, phone, college_name, hsc_year, role, is_blocked, is_approved, active_session_id"
        )
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("site_settings")
        .select("enforce_single_device")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    if (!user || user.is_blocked) {
      return { user: null };
    }

    if (user.role === "STUDENT" && !user.is_approved) {
      return { user: null };
    }

    if (
      settings?.enforce_single_device &&
      user.active_session_id &&
      tokenSid !== user.active_session_id
    ) {
      return { user: null, sessionInvalidated: true };
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        college_name: user.college_name,
        hsc_year: user.hsc_year,
        role: user.role as UserRole,
        is_blocked: user.is_blocked,
      },
    };
  } catch {
    return { user: null };
  }
}

export function isStaffRole(role: UserRole): boolean {
  return role === "ADMIN" || role === "INSTRUCTOR";
}
