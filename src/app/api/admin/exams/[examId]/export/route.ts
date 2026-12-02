import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { generateMeritExportBuffer } from "@/lib/excel-exam";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { examId } = await context.params;
  const supabase = getSupabaseAdmin();

  const [{ data: exam }, { data: attempts }] = await Promise.all([
    supabase.from("exams").select("title").eq("id", examId).single(),
    supabase
      .from("exam_attempts")
      .select("user_id, final_score, correct_count, wrong_count, skipped_count, submitted_at")
      .eq("exam_id", examId)
      .eq("is_official_live", true)
      .not("submitted_at", "is", null)
      .order("final_score", { ascending: false })
      .order("submitted_at", { ascending: true }),
  ]);

  const userIds = Array.from(new Set((attempts ?? []).map((a) => a.user_id)));
  const { data: users } =
    userIds.length > 0
      ? await supabase
          .from("users")
          .select("id, name, phone, college_name")
          .in("id", userIds)
      : { data: [] };

  const userMap = new Map((users ?? []).map((u) => [u.id, u]));

  const rows = (attempts ?? []).map((a, idx) => {
    const u = userMap.get(a.user_id);
    return {
      rank: idx + 1,
      name: u?.name ?? "-",
      phone: u?.phone ?? "-",
      college: u?.college_name ?? null,
      score: Number(a.final_score),
      correct: a.correct_count,
      wrong: a.wrong_count,
      skipped: a.skipped_count,
      submittedAt: a.submitted_at,
    };
  });

  const buf = await generateMeritExportBuffer(exam?.title || "Exam", rows);

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="remedu-merit-${examId.slice(0, 8)}.xlsx"`,
    },
  });
}
