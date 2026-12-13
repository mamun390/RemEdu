import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { Database } from "@/types/database";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  if (body.kind === "subject") {
    const { data, error } = await supabase
      .from("subjects")
      .insert({
        course_id: String(body.course_id),
        name: String(body.name || "").trim(),
        sort_order: Number(body.sort_order || 1),
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ subject: data });
  }

  if (body.kind === "chapter") {
    const { data, error } = await supabase
      .from("chapters")
      .insert({
        subject_id: String(body.subject_id),
        name: String(body.name || "").trim(),
        sort_order: Number(body.sort_order || 1),
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ chapter: data });
  }

  if (body.kind === "class") {
    const { data, error } = await supabase
      .from("classes")
      .insert({
        chapter_id: String(body.chapter_id),
        title: String(body.title || "").trim(),
        instructor_name: String(body.instructor_name || "").trim(),
        class_date: body.class_date ? String(body.class_date) : null,
        youtube_url: body.youtube_url ? String(body.youtube_url).trim() : null,
        drive_note_url: body.drive_note_url ? String(body.drive_note_url).trim() : null,
        slide_url: body.slide_url ? String(body.slide_url).trim() : null,
        extra_link_label: body.extra_link_label ? String(body.extra_link_label).trim() : null,
        extra_link_url: body.extra_link_url ? String(body.extra_link_url).trim() : null,
        linked_exam_id: body.linked_exam_id ? String(body.linked_exam_id) : null,
        is_free_preview: Boolean(body.is_free_preview),
        is_published: Boolean(body.is_published ?? true),
        sort_order: Number(body.sort_order || 1),
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ classItem: data });
  }

  return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  if (body.kind === "reorder" && Array.isArray(body.items)) {
    const table =
      body.table === "subjects"
        ? "subjects"
        : body.table === "chapters"
        ? "chapters"
        : "classes";
    for (const item of body.items as { id: string; sort_order: number }[]) {
      await supabase
        .from(table)
        .update({ sort_order: item.sort_order })
        .eq("id", item.id);
    }
    return NextResponse.json({ ok: true });
  }

  if (body.kind === "subject" && body.id) {
    const { data, error } = await supabase
      .from("subjects")
      .update({ name: String(body.name || "").trim() })
      .eq("id", String(body.id))
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ subject: data });
  }

  if (body.kind === "chapter" && body.id) {
    const chUpdate: { name?: string; subject_id?: string } = {};
    if (body.name !== undefined) chUpdate.name = String(body.name || "").trim();
    if (body.subject_id !== undefined) chUpdate.subject_id = String(body.subject_id);
    const { data, error } = await supabase
      .from("chapters")
      .update(chUpdate)
      .eq("id", String(body.id))
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ chapter: data });
  }

  if (body.kind === "class" && body.id) {
    const updateData: Database["public"]["Tables"]["classes"]["Update"] = {};
    if (body.chapter_id !== undefined) updateData.chapter_id = String(body.chapter_id);
    if (body.title !== undefined) updateData.title = String(body.title);
    if (body.instructor_name !== undefined) updateData.instructor_name = String(body.instructor_name);
    if (body.class_date !== undefined) updateData.class_date = body.class_date || null;
    if (body.youtube_url !== undefined) updateData.youtube_url = body.youtube_url ? String(body.youtube_url).trim() : null;
    if (body.drive_note_url !== undefined) updateData.drive_note_url = body.drive_note_url ? String(body.drive_note_url).trim() : null;
    if (body.slide_url !== undefined) updateData.slide_url = body.slide_url ? String(body.slide_url).trim() : null;
    if (body.extra_link_label !== undefined) updateData.extra_link_label = body.extra_link_label ? String(body.extra_link_label).trim() : null;
    if (body.extra_link_url !== undefined) updateData.extra_link_url = body.extra_link_url ? String(body.extra_link_url).trim() : null;
    if (body.linked_exam_id !== undefined) updateData.linked_exam_id = body.linked_exam_id || null;
    if (body.is_published !== undefined) updateData.is_published = Boolean(body.is_published);
    if (body.is_free_preview !== undefined) updateData.is_free_preview = Boolean(body.is_free_preview);

    const { data, error } = await supabase
      .from("classes")
      .update(updateData)
      .eq("id", String(body.id))
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ classItem: data });
  }

  return NextResponse.json({ error: "Invalid update" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");
  const id = searchParams.get("id");
  if (!id || !["subjects", "chapters", "classes"].includes(table || "")) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  await supabase
    .from(table as "subjects" | "chapters" | "classes")
    .delete()
    .eq("id", id);

  return NextResponse.json({ ok: true });
}
