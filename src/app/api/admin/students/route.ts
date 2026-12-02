import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, normalizeBdPhone } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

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
        { error: `"${phone}" নম্বরে কোনো স্টুডেন্ট অ্যাকাউন্ট পাওয়া যায়নি। তাকে প্রথমে রেজিস্টার করতে বলুন।` },
        { status: 404 }
      );
    }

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
    const role = body.role === "INSTRUCTOR" || body.role === "ADMIN" ? body.role : "STUDENT";
    await supabase
      .from("users")
      .update({ role })
      .eq("id", String(body.userId));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
