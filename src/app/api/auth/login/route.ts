import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import {
  createSessionCookie,
  encryptAdminPassword,
  isValidBdPhone,
  normalizeBdPhone,
  verifyPassword,
} from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import {
  buildRegistrationPaymentWhatsappUrl,
  normalizeWhatsappNumber,
} from "@/lib/whatsapp";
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
      .select(
        "id, name, phone, password_hash, encrypted_password, role, is_blocked, is_approved"
      )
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

    // Block unapproved students until Admin matches payment & approves
    if (user.role === "STUDENT" && !user.is_approved) {
      const [{ data: pendingReq }, settings] = await Promise.all([
        supabase
          .from("registration_requests")
          .select("request_code, course_id, status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        getSiteSettings(),
      ]);

      let courseTitle = "নির্বাচিত কোর্স";
      if (pendingReq?.course_id) {
        const { data: course } = await supabase
          .from("courses")
          .select("title")
          .eq("id", pendingReq.course_id)
          .maybeSingle();
        if (course?.title) courseTitle = course.title;
      }

      const waNum = normalizeWhatsappNumber(settings.whatsapp_primary);

      return NextResponse.json(
        {
          error:
            "আপনার অ্যাকাউন্ট এখনো অ্যাডমিন অনুমোদন করেননি। অনুগ্রহ করে আপনার Registration ID ব্যবহার করে WhatsApp-এ পেমেন্ট কনফার্ম করুন।",
          pendingRequest: pendingReq
            ? {
                requestCode: pendingReq.request_code,
                status: pendingReq.status,
                courseTitle,
                phone: user.phone,
                whatsappNumber: `0${waNum.replace(/^880/, "")}`,
                whatsappUrl: buildRegistrationPaymentWhatsappUrl(
                  settings.whatsapp_primary,
                  courseTitle,
                  pendingReq.request_code,
                  user.phone
                ),
              }
            : null,
        },
        { status: 403 }
      );
    }

    const sessionId = randomUUID();
    await supabase
      .from("users")
      .update({
        active_session_id: sessionId,
        ...(user.encrypted_password
          ? {}
          : { encrypted_password: encryptAdminPassword(parsed.data.password) }),
      })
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
