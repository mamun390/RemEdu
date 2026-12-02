import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = await req.json().catch(() => ({}));
  const incomingAnswers: Record<string, string> =
    body && typeof body.answers === "object" && body.answers !== null
      ? body.answers
      : {};

  const supabase = getSupabaseAdmin();
  const { data: attempt } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("id", attemptId)
    .maybeSingle();

  if (!attempt || attempt.user_id !== user.id) {
    return NextResponse.json({ error: "অ্যাটেম্পট পাওয়া যায়নি।" }, { status: 404 });
  }

  if (attempt.submitted_at) {
    return NextResponse.json({
      attemptId: attempt.id,
      alreadySubmitted: true,
    });
  }

  const { data: exam } = await supabase
    .from("exams")
    .select("*")
    .eq("id", attempt.exam_id)
    .single();

  if (!exam) {
    return NextResponse.json({ error: "এক্সাম পাওয়া যায়নি।" }, { status: 404 });
  }

  const { data: questions } = await supabase
    .from("questions")
    .select("id, correct_option")
    .eq("exam_id", attempt.exam_id);

  const now = new Date();
  const graceMs = 20_000;
  const expired = now.getTime() > new Date(attempt.expires_at).getTime() + graceMs;

  // If strictly past grace period, use last synced draft answers so late payloads can't cheat
  const finalSelectionMap: Record<string, string> = expired
    ? ((attempt.draft_answers_json as Record<string, string>) || {})
    : incomingAnswers;

  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  const answerRows = (questions ?? []).map((q) => {
    const rawPick = finalSelectionMap[q.id];
    const selected =
      rawPick === "A" || rawPick === "B" || rawPick === "C" || rawPick === "D"
        ? rawPick
        : null;

    if (!selected) {
      skippedCount += 1;
      return {
        attempt_id: attempt.id,
        question_id: q.id,
        selected_option: null,
        is_correct: false,
      };
    }

    const isCorrect = selected === q.correct_option;
    if (isCorrect) correctCount += 1;
    else wrongCount += 1;

    return {
      attempt_id: attempt.id,
      question_id: q.id,
      selected_option: selected,
      is_correct: isCorrect,
    };
  });

  const markPerQ = Number(exam.marks_per_question);
  const negVal = exam.negative_marking_enabled
    ? Number(exam.negative_mark_value)
    : 0;
  const finalScore = Number(
    (correctCount * markPerQ - wrongCount * negVal).toFixed(2)
  );

  if (answerRows.length > 0) {
    await supabase
      .from("attempt_answers")
      .upsert(answerRows, { onConflict: "attempt_id,question_id" });
  }

  await supabase
    .from("exam_attempts")
    .update({
      submitted_at: now.toISOString(),
      correct_count: correctCount,
      wrong_count: wrongCount,
      skipped_count: skippedCount,
      final_score: finalScore,
      draft_answers_json: finalSelectionMap,
    })
    .eq("id", attempt.id);

  return NextResponse.json({
    attemptId: attempt.id,
    correctCount,
    wrongCount,
    skippedCount,
    finalScore,
  });
}
