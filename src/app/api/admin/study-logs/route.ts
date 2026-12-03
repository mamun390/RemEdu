import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Missing study log id" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("study_logs")
    .update({
      topic_name: String(body.topic_name || "").trim(),
      summary_paragraph: String(body.summary_paragraph || "").trim(),
      study_date: body.study_date ? String(body.study_date) : undefined,
      subject_id: body.subject_id !== undefined ? body.subject_id || null : undefined,
      chapter_id: body.chapter_id !== undefined ? body.chapter_id || null : undefined,
    })
    .eq("id", String(body.id))
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ log: data });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing study log id" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("study_logs").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
