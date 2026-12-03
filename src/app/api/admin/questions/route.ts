import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.exam_id || !body.question_text) {
    return NextResponse.json({ error: "প্রশ্ন ও এক্সাম ID প্রয়োজন।" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { count } = await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("exam_id", String(body.exam_id));

  const { data, error } = await supabase
    .from("questions")
    .insert({
      exam_id: String(body.exam_id),
      question_text: String(body.question_text).trim(),
      option_a: String(body.option_a || "").trim(),
      option_b: String(body.option_b || "").trim(),
      option_c: String(body.option_c || "").trim(),
      option_d: String(body.option_d || "").trim(),
      correct_option: String(body.correct_option || "A"),
      explanation: body.explanation ? String(body.explanation).trim() : null,
      tag: body.tag ? String(body.tag).trim() : null,
      sort_order: (count ?? 0) + 1,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ question: data });
}
