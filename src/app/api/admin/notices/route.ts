import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("notices")
    .insert({
      title: String(body.title || "").trim(),
      body: body.body ? String(body.body).trim() : null,
      is_banner: Boolean(body.is_banner ?? true),
      is_active: Boolean(body.is_active ?? true),
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ notice: data });
}

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("notices")
    .update({ is_active: Boolean(body.is_active) })
    .eq("id", String(body.id))
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ notice: data });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

  const supabase = getSupabaseAdmin();
  await supabase.from("notices").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
