import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import {
  createSessionCookie,
  isValidBdPhone,
  normalizeBdPhone,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { UserRole } from "@/types/database";

const loginSchema = z.object({
  phone: z.string().trim().min(10, "ফোন নম্বর দিন"),
  password: z.string().min(1, "পাসওয়ার্ড দিন"),
});

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "সার্ভার ডাটাবেস এখনো কনফিগার করা হয়নি।" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "সঠিক তথ্য দিন" },
        { status: 400 }
      );
    }

    const phone = normalizeBdPhone(parsed.data.phone);
    if (!isValidBdPhone(phone)) {
      return NextResponse.json(
        { error: "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: user } = await supabase
      .from("users")
      .select("id, name, phone, password_hash, role, is_blocked")
      .eq("phone", phone)
      .maybeSingle();

    if (!user) {
      return NextResponse.json(
        { error: "ফোন নম্বর বা পাসওয়ার্ড ভুল হয়েছে।" },
        { status: 401 }
      );
    }

    if (user.is_blocked) {
      return NextResponse.json(
        { error: "আপনার অ্যাকাউন্ট সাময়িকভাবে ব্লক করা হয়েছে। সাপোর্টে যোগাযোগ করুন।" },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(parsed.data.password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "ফোন নম্বর বা পাসওয়ার্ড ভুল হয়েছে।" },
        { status: 401 }
      );
    }

    const sessionId = randomUUID();
    await supabase
      .from("users")
      .update({ active_session_id: sessionId })
      .eq("id", user.id);

    await createSessionCookie(user.id, user.role as UserRole, sessionId);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "লগইন করতে সমস্যা হয়েছে।" },
      { status: 400 }
    );
  }
}
