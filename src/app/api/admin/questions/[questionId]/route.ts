import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ questionId: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { questionId } = await context.params;
  const body = await req.json();
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("questions")
    .update({
      question_text: String(body.question_text || "").trim(),
      option_a: String(body.option_a || "").trim(),
      option_b: String(body.option_b || "").trim(),
      option_c: String(body.option_c || "").trim(),
      option_d: String(body.option_d || "").trim(),
      correct_option: String(body.correct_option || "A"),
      explanation: body.explanation ? String(body.explanation) : null,
      tag: body.tag ? String(body.tag) : null,
    })
    .eq("id", questionId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ question: data });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ questionId: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { questionId } = await context.params;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("questions")
    .delete()
    .eq("id", questionId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
