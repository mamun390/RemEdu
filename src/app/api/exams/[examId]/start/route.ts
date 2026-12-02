import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { deterministicShuffle, getExamPhase } from "@/lib/exam-lifecycle";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ examId: string }> }
) {
  const { user, sessionInvalidated } = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      {
        error: sessionInvalidated
          ? "অন্য ডিভাইস থেকে লগইন করা হয়েছে। আবার লগইন করুন।"
          : "এক্সাম দিতে প্রথমে লগইন করুন।",
      },
      { status: 401 }
    );
  }

  const { examId } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: exam } = await supabase
    .from("exams")
    .select("*")
    .eq("id", examId)
    .maybeSingle();

  if (!exam || (!exam.is_published && !isStaffRole(user.role))) {
    return NextResponse.json({ error: "এক্সামটি পাওয়া যায়নি।" }, { status: 404 });
  }

  // Enrollment check for paid course exams
  if (!exam.is_free_exam && exam.course_id && !isStaffRole(user.role)) {
    const { data: course } = await supabase
      .from("courses")
      .select("is_free")
      .eq("id", exam.course_id)
      .maybeSingle();

    if (!course?.is_free) {
      const { data: enrollment } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", user.id)
        .eq("course_id", exam.course_id)
        .eq("status", "ACTIVE")
        .maybeSingle();

      if (!enrollment) {
        return NextResponse.json(
          { error: "এই এক্সামটি দিতে কোর্সটিতে এনরোল থাকতে হবে।" },
          { status: 403 }
        );
      }
    }
  }

  const now = new Date();
  const phase = getExamPhase(exam, now);

  if (phase === "UPCOMING") {
    return NextResponse.json(
      { error: "লাইভ এক্সাম এখনো শুরু হয়নি। অনুগ্রহ করে নির্ধারিত সময়ে চেষ্টা করুন।" },
      { status: 403 }
    );
  }

  const isOfficialLive = phase === "LIVE";

  if (isOfficialLive) {
    // Check if an official live attempt already exists
    const { data: existingLive } = await supabase
      .from("exam_attempts")
      .select("*")
      .eq("exam_id", exam.id)
      .eq("user_id", user.id)
      .eq("is_official_live", true)
      .maybeSingle();

    if (existingLive) {
      if (existingLive.submitted_at) {
        return NextResponse.json(
          {
            error:
              "লাইভ সেশনে আপনি একবারই অংশগ্রহণ করতে পারবেন। লাইভ শেষ হলে প্র্যাকটিস মোডে আবার দিতে পারবেন।",
            attemptId: existingLive.id,
          },
          { status: 409 }
        );
      }

      // Resume in-progress live attempt
      return buildExamStartPayload(supabase, exam, existingLive);
    }
  }

  // Check if an unsubmitted practice attempt exists to resume, or create a new one
  if (!isOfficialLive) {
    const { data: openPractice } = await supabase
      .from("exam_attempts")
      .select("*")
      .eq("exam_id", exam.id)
      .eq("user_id", user.id)
      .eq("is_official_live", false)
      .is("submitted_at", null)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (openPractice && new Date(openPractice.expires_at).getTime() > now.getTime()) {
      return buildExamStartPayload(supabase, exam, openPractice);
    }
  }

  const durationMs = exam.duration_minutes * 60 * 1000;
  let expiresAt = new Date(now.getTime() + durationMs);
  if (isOfficialLive && exam.live_end_at) {
    const windowEnd = new Date(exam.live_end_at);
    if (windowEnd.getTime() < expiresAt.getTime()) {
      expiresAt = windowEnd;
    }
  }

  const { data: createdAttempt, error: createErr } = await supabase
    .from("exam_attempts")
    .insert({
      exam_id: exam.id,
      user_id: user.id,
      is_official_live: isOfficialLive,
      started_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
      draft_answers_json: {},
    })
    .select("*")
    .single();

  if (createErr || !createdAttempt) {
    return NextResponse.json(
      { error: "এক্সাম শুরু করা যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }

  return buildExamStartPayload(supabase, exam, createdAttempt);
}

async function buildExamStartPayload(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  exam: {
    id: string;
    title: string;
    duration_minutes: number;
    marks_per_question: number;
    negative_marking_enabled: boolean;
    negative_mark_value: number;
    shuffle_questions: boolean;
    shuffle_options: boolean;
  },
  attempt: {
    id: string;
    is_official_live: boolean;
    started_at: string;
    expires_at: string;
    draft_answers_json: unknown;
  }
) {
  // Explicitly omit correct_option and explanation during active exam!
  const { data: rawQuestions } = await supabase
    .from("questions")
    .select(
      "id, question_text, option_a, option_b, option_c, option_d, tag, image_url, sort_order"
    )
    .eq("exam_id", exam.id)
    .order("sort_order", { ascending: true });

  const ordered = exam.shuffle_questions
    ? deterministicShuffle(rawQuestions ?? [], attempt.id)
    : rawQuestions ?? [];

  const questions = ordered.map((q) => {
    const baseOptions = [
      { key: "A" as const, text: q.option_a },
      { key: "B" as const, text: q.option_b },
      { key: "C" as const, text: q.option_c },
      { key: "D" as const, text: q.option_d },
    ];
    const options = exam.shuffle_options
      ? deterministicShuffle(baseOptions, `${attempt.id}-${q.id}`)
      : baseOptions;

    return {
      id: q.id,
      question_text: q.question_text,
      tag: q.tag,
      image_url: q.image_url,
      options,
    };
  });

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      is_official_live: attempt.is_official_live,
      started_at: attempt.started_at,
      expires_at: attempt.expires_at,
      draft_answers: attempt.draft_answers_json || {},
    },
    exam: {
      id: exam.id,
      title: exam.title,
      duration_minutes: exam.duration_minutes,
      marks_per_question: Number(exam.marks_per_question),
      negative_marking_enabled: exam.negative_marking_enabled,
      negative_mark_value: Number(exam.negative_mark_value),
    },
    serverNow: new Date().toISOString(),
    questions,
  });
}
