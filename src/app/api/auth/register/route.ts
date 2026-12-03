import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomInt } from "crypto";
import {
  encryptAdminPassword,
  hashPassword,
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

const registerSchema = z.object({
  name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে").max(120),
  phone: z.string().trim().min(10, "সঠিক ফোন নম্বর দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে").max(100),
  courseId: z.string().uuid("অনুগ্রহ করে একটি কোর্স নির্বাচন করুন"),
  collegeName: z.string().trim().max(180).optional(),
  hscYear: z.string().trim().max(10).optional(),
});

async function generateUniqueRequestCode(
  supabase: ReturnType<typeof getSupabaseAdmin>
): Promise<string> {
  for (let i = 0; i < 6; i++) {
    const code = `REM-${randomInt(100000, 999999)}`;
    const { data } = await supabase
      .from("registration_requests")
      .select("id")
      .eq("request_code", code)
      .maybeSingle();
    if (!data) return code;
  }
  return `REM-${Date.now().toString().slice(-6)}`;
}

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
    const [{ data: course }, settings, { data: existingUser }] =
      await Promise.all([
        supabase
          .from("courses")
          .select("id, title, fee_bdt, is_free, is_published")
          .eq("id", parsed.data.courseId)
          .eq("is_published", true)
          .maybeSingle(),
        getSiteSettings(),
        supabase
          .from("users")
          .select("id, name, phone, password_hash, encrypted_password, is_approved")
          .eq("phone", phone)
          .maybeSingle(),
      ]);

    if (!course) {
      return NextResponse.json(
        { error: "নির্বাচিত কোর্সটি বর্তমানে উপলব্ধ নয়।" },
        { status: 400 }
      );
    }

    let userId: string;

    if (existingUser) {
      const passOk = await verifyPassword(
        parsed.data.password,
        existingUser.password_hash
      );
      if (!passOk) {
        return NextResponse.json(
          {
            error:
              "এই ফোন নম্বর দিয়ে আগে থেকে রিকোয়েস্ট/অ্যাকাউন্ট আছে। একই পাসওয়ার্ড দিয়ে নতুন কোর্স রিকোয়েস্ট করুন অথবা লগইন করুন।",
          },
          { status: 409 }
        );
      }
      userId = existingUser.id;
      if (!existingUser.encrypted_password) {
        await supabase
          .from("users")
          .update({
            encrypted_password: encryptAdminPassword(parsed.data.password),
          })
          .eq("id", userId);
      }

      // Return existing pending request for same course if already submitted
      const { data: existingReq } = await supabase
        .from("registration_requests")
        .select("request_code, status")
        .eq("user_id", userId)
        .eq("course_id", course.id)
        .eq("status", "PENDING")
        .maybeSingle();

      if (existingReq) {
        const waNum = normalizeWhatsappNumber(settings.whatsapp_primary);
        return NextResponse.json({
          requestCode: existingReq.request_code,
          courseTitle: course.title,
          feeBdt: course.is_free ? 0 : course.fee_bdt,
          isFree: course.is_free,
          phone,
          whatsappNumber: `0${waNum.replace(/^880/, "")}`,
          whatsappUrl: buildRegistrationPaymentWhatsappUrl(
            settings.whatsapp_primary,
            course.title,
            existingReq.request_code,
            phone
          ),
          message: "আপনার পূর্বের পেন্ডিং রিকোয়েস্ট ID পাওয়া গেছে।",
        });
      }
    } else {
      const passwordHash = await hashPassword(parsed.data.password);
      const encryptedPassword = encryptAdminPassword(parsed.data.password);
      const { data: createdUser, error: userErr } = await supabase
        .from("users")
        .insert({
          name: parsed.data.name,
          phone,
          password_hash: passwordHash,
          encrypted_password: encryptedPassword,
          college_name: parsed.data.collegeName || null,
          hsc_year: parsed.data.hscYear || null,
          role: "STUDENT",
          is_approved: false,
        })
        .select("id")
        .single();

      if (userErr || !createdUser) {
        return NextResponse.json(
          { error: "রেজিস্ট্রেশন রিকোয়েস্ট তৈরি করা যায়নি।" },
          { status: 500 }
        );
      }
      userId = createdUser.id;
    }

    const requestCode = await generateUniqueRequestCode(supabase);

    const { error: reqErr } = await supabase
      .from("registration_requests")
      .insert({
        request_code: requestCode,
        user_id: userId,
        course_id: course.id,
        status: "PENDING",
      });

    if (reqErr) {
      return NextResponse.json(
        { error: "কোর্স রিকোয়েস্ট সংরক্ষণ করা যায়নি।" },
        { status: 500 }
      );
    }

    const waNum = normalizeWhatsappNumber(settings.whatsapp_primary);

    return NextResponse.json({
      requestCode,
      courseTitle: course.title,
      feeBdt: course.is_free ? 0 : course.fee_bdt,
      isFree: course.is_free,
      phone,
      whatsappNumber: `0${waNum.replace(/^880/, "")}`,
      whatsappUrl: buildRegistrationPaymentWhatsappUrl(
        settings.whatsapp_primary,
        course.title,
        requestCode,
        phone
      ),
      message: "রেজিস্ট্রেশন রিকোয়েস্ট সফলভাবে জমা হয়েছে!",
    });
  } catch {
    return NextResponse.json(
      { error: "রিকোয়েস্ট প্রসেস করা যায়নি।" },
      { status: 400 }
    );
  }
}
