import { NextRequest, NextResponse } from "next/server";
import {
  encryptAdminPassword,
  getCurrentUser,
  hashPassword,
  isValidBdPhone,
  normalizeBdPhone,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  if (body.action === "approveRequest") {
    const requestId = String(body.requestId || "");
    const { data: reqRow } = await supabase
      .from("registration_requests")
      .select("*")
      .eq("id", requestId)
      .maybeSingle();

    if (!reqRow) {
      return NextResponse.json(
        { error: "রিকোয়েস্ট পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();

    await Promise.all([
      supabase
        .from("registration_requests")
        .update({
          status: "APPROVED",
          admin_note: body.adminNote ? String(body.adminNote) : "WhatsApp Payment Verified",
          reviewed_by: user.id,
          reviewed_at: now,
        })
        .eq("id", reqRow.id),
      supabase
        .from("users")
        .update({ is_approved: true })
        .eq("id", reqRow.user_id),
      supabase.from("enrollments").upsert(
        {
          user_id: reqRow.user_id,
          course_id: reqRow.course_id,
          enrolled_by_admin_id: user.id,
          status: "ACTIVE",
          enrolled_at: now,
        },
        { onConflict: "user_id,course_id" }
      ),
    ]);

    return NextResponse.json({ ok: true });
  }

  if (body.action === "rejectRequest") {
    const requestId = String(body.requestId || "");
    await supabase
      .from("registration_requests")
      .update({
        status: "REJECTED",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", requestId);

    return NextResponse.json({ ok: true });
  }

  if (body.action === "enroll") {
    const phone = normalizeBdPhone(String(body.phone || ""));
    const courseId = String(body.courseId || "");

    const { data: targetUser } = await supabase
      .from("users")
      .select("id, name, phone")
      .eq("phone", phone)
      .maybeSingle();

    if (!targetUser) {
      return NextResponse.json(
        {
          error: `"${phone}" নম্বরে কোনো স্টুডেন্ট অ্যাকাউন্ট পাওয়া যায়নি। তাকে প্রথমে রেজিস্ট্রেশন রিকোয়েস্ট করতে বলুন।`,
        },
        { status: 404 }
      );
    }

    await supabase
      .from("users")
      .update({ is_approved: true })
      .eq("id", targetUser.id);

    const { error } = await supabase.from("enrollments").upsert(
      {
        user_id: targetUser.id,
        course_id: courseId,
        enrolled_by_admin_id: user.id,
        status: "ACTIVE",
        enrolled_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_id" }
    );

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, student: targetUser });
  }

  if (body.action === "revoke") {
    await supabase
      .from("enrollments")
      .update({ status: "REVOKED" })
      .eq("user_id", String(body.userId))
      .eq("course_id", String(body.courseId));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "toggleBlock") {
    await supabase
      .from("users")
      .update({ is_blocked: Boolean(body.is_blocked) })
      .eq("id", String(body.userId));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "setRole") {
    const role =
      body.role === "INSTRUCTOR" || body.role === "ADMIN" ? body.role : "STUDENT";
    await supabase
      .from("users")
      .update({ role, is_approved: true })
      .eq("id", String(body.userId));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "resetPassword") {
    const targetUserId = String(body.userId || "");
    const newPassword = String(body.newPassword || "").trim();
    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(newPassword);
    const encryptedPassword = encryptAdminPassword(newPassword);

    const { error } = await supabase
      .from("users")
      .update({
        password_hash: passwordHash,
        encrypted_password: encryptedPassword,
      })
      .eq("id", targetUserId);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, plainPassword: newPassword });
  }

  if (body.action === "updateProfile") {
    const targetUserId = String(body.userId || "");
    const phone = normalizeBdPhone(String(body.phone || ""));
    if (!isValidBdPhone(phone)) {
      return NextResponse.json(
        { error: "সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (01XXXXXXXXX)।" },
        { status: 400 }
      );
    }

    const { data: conflict } = await supabase
      .from("users")
      .select("id")
      .eq("phone", phone)
      .neq("id", targetUserId)
      .maybeSingle();

    if (conflict) {
      return NextResponse.json(
        { error: "এই ফোন নম্বরটি অন্য একটি অ্যাকাউন্টে ব্যবহৃত হচ্ছে।" },
        { status: 409 }
      );
    }

    const { error } = await supabase
      .from("users")
      .update({
        phone,
        name: body.name ? String(body.name).trim() : undefined,
        college_name:
          body.college_name !== undefined
            ? String(body.college_name || "").trim() || null
            : undefined,
        hsc_year:
          body.hsc_year !== undefined
            ? String(body.hsc_year || "").trim() || null
            : undefined,
      })
      .eq("id", targetUserId);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, phone });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }
  if (userId === user.id) {
    return NextResponse.json(
      { error: "নিজের অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না।" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("users").delete().eq("id", userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
