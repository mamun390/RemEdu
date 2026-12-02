import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const { examId } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: attempts } = await supabase
    .from("exam_attempts")
    .select("id, user_id, final_score, correct_count, wrong_count, submitted_at")
    .eq("exam_id", examId)
    .eq("is_official_live", true)
    .not("submitted_at", "is", null)
    .order("final_score", { ascending: false })
    .order("submitted_at", { ascending: true })
    .limit(100);

  const userIds = Array.from(new Set((attempts ?? []).map((a) => a.user_id)));
  const { data: users } =
    userIds.length > 0
      ? await supabase
          .from("users")
          .select("id, name, college_name")
          .in("id", userIds)
      : { data: [] };

  const userMap = new Map((users ?? []).map((u) => [u.id, u]));

  const leaderboard = (attempts ?? []).map((a, idx) => {
    const student = userMap.get(a.user_id);
    return {
      rank: idx + 1,
      attemptId: a.id,
      name: student?.name ?? "শিক্ষার্থী",
      college: student?.college_name ?? null,
      score: Number(a.final_score),
      correct: a.correct_count,
      wrong: a.wrong_count,
      submittedAt: a.submitted_at,
    };
  });

  return NextResponse.json({ leaderboard });
}
