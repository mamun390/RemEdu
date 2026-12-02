import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import {
  createSessionCookie,
  hashPassword,
  isValidBdPhone,
  normalizeBdPhone,
} from "@/lib/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const registerSchema = z.object({
  name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে").max(120),
  phone: z.string().trim().min(10, "সঠিক ফোন নম্বর দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে").max(100),
  collegeName: z.string().trim().max(180).optional(),
  hscYear: z.string().trim().max(10).optional(),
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
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" },
        { status: 400 }
      );
    }

    const phone = normalizeBdPhone(parsed.data.phone);
    if (!isValidBdPhone(phone)) {
      return NextResponse.json(
        { error: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("phone", phone)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "এই ফোন নম্বর দিয়ে ইতোমধ্যে অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const sessionId = randomUUID();

    const { data: created, error } = await supabase
      .from("users")
      .insert({
        name: parsed.data.name,
        phone,
        password_hash: passwordHash,
        college_name: parsed.data.collegeName || null,
        hsc_year: parsed.data.hscYear || null,
        role: "STUDENT",
        active_session_id: sessionId,
      })
      .select("id, name, phone, role")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: "অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে।" },
        { status: 500 }
      );
    }

    await createSessionCookie(created.id, "STUDENT", sessionId);

    return NextResponse.json({
      user: created,
      message: "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!",
    });
  } catch {
    return NextResponse.json(
      { error: "রিকোয়েস্ট প্রসেস করা যায়নি।" },
      { status: 400 }
    );
  }
}
