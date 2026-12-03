import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

const logSchema = z.object({
  subjectId: z.string().uuid().optional().nullable(),
  chapterId: z.string().uuid().optional().nullable(),
  topicName: z.string().trim().min(1, "টপিকের নাম লিখুন").max(200),
  summaryParagraph: z
    .string()
    .trim()
    .min(5, "আজ কী কী পড়েছেন সংক্ষেপে লিখুন")
    .max(2000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { user } = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "পড়াশোনা সাবমিট করতে অনুগ্রহ করে লগইন করুন।" },
      { status: 401 }
    );
  }

  const { slug } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: course } = await supabase
    .from("courses")
    .select("id, is_free")
    .eq("slug", slug)
    .maybeSingle();

  if (!course) {
    return NextResponse.json({ error: "কোর্স পাওয়া যায়নি।" }, { status: 404 });
  }

  if (!course.is_free && !isStaffRole(user.role)) {
    const { data: enr } = await supabase
      .from("enrollments")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .eq("status", "ACTIVE")
      .maybeSingle();
    if (!enr) {
      return NextResponse.json(
        { error: "এই কোর্সে এনরোল করা শিক্ষার্থীরাই স্টাডি লগ সাবমিট করতে পারবেন।" },
        { status: 403 }
      );
    }
  }

  const body = await req.json().catch(() => ({}));
  const parsed = logSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়।" },
      { status: 400 }
    );
  }

  const { data: inserted, error } = await supabase
    .from("study_logs")
    .insert({
      user_id: user.id,
      course_id: course.id,
      subject_id: parsed.data.subjectId || null,
      chapter_id: parsed.data.chapterId || null,
      topic_name: parsed.data.topicName,
      summary_paragraph: parsed.data.summaryParagraph,
    })
    .select("*")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { error: "সাবমিট করা যায়নি, আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }

  return NextResponse.json({ log: inserted });
}
