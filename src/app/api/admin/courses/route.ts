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
  const title = String(body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "কোর্সের নাম দিন।" }, { status: 400 });
  }

  const slug =
    String(body.slug || "").trim().toLowerCase() ||
    `course-${Date.now()}`;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("courses")
    .insert({
      unit_id: Number(body.unit_id),
      title,
      slug,
      description: String(body.description || ""),
      cover_image_url: body.cover_image_url ? String(body.cover_image_url) : null,
      fee_bdt: body.is_free ? 0 : Number(body.fee_bdt || 0),
      original_fee_bdt: body.original_fee_bdt ? Number(body.original_fee_bdt) : null,
      is_free: Boolean(body.is_free),
      is_published: Boolean(body.is_published ?? true),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ course: data });
}

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Course ID required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const updatePayload: Database["public"]["Tables"]["courses"]["Update"] = {};
  if (body.title !== undefined) updatePayload.title = String(body.title);
  if (body.description !== undefined) updatePayload.description = String(body.description);
  if (body.unit_id !== undefined) updatePayload.unit_id = Number(body.unit_id);
  if (body.fee_bdt !== undefined) updatePayload.fee_bdt = Number(body.fee_bdt);
  if (body.original_fee_bdt !== undefined) {
    updatePayload.original_fee_bdt = body.original_fee_bdt ? Number(body.original_fee_bdt) : null;
  }
  if (body.is_free !== undefined) updatePayload.is_free = Boolean(body.is_free);
  if (body.is_published !== undefined) updatePayload.is_published = Boolean(body.is_published);
  if (body.cover_image_url !== undefined) updatePayload.cover_image_url = body.cover_image_url || null;

  const { data, error } = await supabase
    .from("courses")
    .update(updatePayload)
    .eq("id", String(body.id))
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ course: data });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing course id" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("courses").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
