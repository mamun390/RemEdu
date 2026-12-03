import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  if (body.kind === "assign") {
    const { error } = await supabase.from("course_instructors").upsert(
      {
        course_id: String(body.course_id),
        instructor_id: String(body.instructor_id),
        sort_order: Number(body.sort_order || 1),
      },
      { onConflict: "course_id,instructor_id" }
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const { data, error } = await supabase
    .from("instructors")
    .insert({
      name: String(body.name || "").trim(),
      role_badge: String(body.role_badge || "Instructor").trim(),
      department: String(body.department || "").trim(),
      university: String(body.university || "Jahangirnagar University").trim(),
      photo_url: body.photo_url ? String(body.photo_url).trim() : null,
      profile_url: body.profile_url ? String(body.profile_url).trim() : null,
      sort_order: Number(body.sort_order || 1),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  if (body.course_id && data) {
    await supabase.from("course_instructors").upsert(
      {
        course_id: String(body.course_id),
        instructor_id: data.id,
        sort_order: Number(body.sort_order || 1),
      },
      { onConflict: "course_id,instructor_id" }
    );
  }

  return NextResponse.json({ instructor: data });
}

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Instructor ID required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("instructors")
    .update({
      name: String(body.name || "").trim(),
      role_badge: String(body.role_badge || "Instructor").trim(),
      department: String(body.department || "").trim(),
      university: String(body.university || "Jahangirnagar University").trim(),
      photo_url: body.photo_url ? String(body.photo_url).trim() : null,
      profile_url: body.profile_url ? String(body.profile_url).trim() : null,
    })
    .eq("id", String(body.id))
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ instructor: data });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  const instructorId = searchParams.get("instructorId");

  const supabase = getSupabaseAdmin();
  if (courseId && instructorId) {
    await supabase
      .from("course_instructors")
      .delete()
      .eq("course_id", courseId)
      .eq("instructor_id", instructorId);
    return NextResponse.json({ ok: true });
  }

  if (instructorId) {
    await supabase.from("instructors").delete().eq("id", instructorId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
}
