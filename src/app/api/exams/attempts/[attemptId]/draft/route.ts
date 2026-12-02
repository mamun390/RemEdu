import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = await req.json().catch(() => ({}));
  const answers =
    body && typeof body.answers === "object" && body.answers !== null
      ? body.answers
      : {};

  const supabase = getSupabaseAdmin();
  const { data: attempt } = await supabase
    .from("exam_attempts")
    .select("id, user_id, submitted_at, expires_at")
    .eq("id", attemptId)
    .maybeSingle();

  if (!attempt || attempt.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (attempt.submitted_at) {
    return NextResponse.json({ error: "Already submitted" }, { status: 409 });
  }

  const graceDeadline = new Date(attempt.expires_at).getTime() + 20_000;
  if (Date.now() > graceDeadline) {
    return NextResponse.json({ error: "Time expired" }, { status: 410 });
  }

  await supabase
    .from("exam_attempts")
    .update({ draft_answers_json: answers })
    .eq("id", attempt.id);

  return NextResponse.json({ saved: true });
}
