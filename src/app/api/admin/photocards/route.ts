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

  const { data, error } = await supabase
    .from("photocards")
    .insert({
      title: String(body.title || "").trim(),
      subtitle: body.subtitle ? String(body.subtitle).trim() : null,
      tag: String(body.tag || "Daily Study Card").trim(),
      image_url: body.image_url ? String(body.image_url).trim() : null,
      link_url: body.link_url ? String(body.link_url).trim() : null,
      sort_order: Number(body.sort_order || 1),
      is_active: true,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ photocard: data });
}

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("photocards")
    .update({ is_active: Boolean(body.is_active) })
    .eq("id", String(body.id))
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ photocard: data });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

  const supabase = getSupabaseAdmin();
  await supabase.from("photocards").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
