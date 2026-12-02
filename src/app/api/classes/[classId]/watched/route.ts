import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ classId: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
  }

  const { classId } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase
    .from("class_progress")
    .select("class_id")
    .eq("user_id", user.id)
    .eq("class_id", classId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("class_progress")
      .delete()
      .eq("user_id", user.id)
      .eq("class_id", classId);
    return NextResponse.json({ watched: false });
  }

  await supabase
    .from("class_progress")
    .insert({ user_id: user.id, class_id: classId });

  return NextResponse.json({ watched: true });
}
