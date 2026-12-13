import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { Database } from "@/types/database";

function parseExamTimestamp(value: unknown): {
  iso: string | null;
  invalid: boolean;
} {
  if (value === null || value === undefined || value === "") {
    return { iso: null, invalid: false };
  }
  const raw = String(value).trim();
  if (!raw) return { iso: null, invalid: false };
  // If timezone-naive datetime-local (e.g. "2026-12-07T09:25"), interpret as Bangladesh Standard Time (+06:00)
  const normalized = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(raw)
    ? `${raw}+06:00`
    : raw;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return { iso: null, invalid: true };
  }
  return { iso: parsed.toISOString(), invalid: false };
}

function normalizeCourseIds(body: {
  course_ids?: unknown;
  course_id?: unknown;
  is_free_exam?: unknown;
}): string[] {
  if (body.is_free_exam) return [];
  if (Array.isArray(body.course_ids)) {
    return Array.from(
      new Set(
        body.course_ids
          .map((id) => String(id || "").trim())
          .filter(Boolean)
      )
    );
  }
  if (body.course_id) {
    const single = String(body.course_id).trim();
    return single ? [single] : [];
  }
  return [];
}

async function syncExamCourses(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  examId: string,
  courseIds: string[]
) {
  await supabase.from("exam_courses").delete().eq("exam_id", examId);
  if (courseIds.length > 0) {
    await supabase.from("exam_courses").insert(
      courseIds.map((cid) => ({
        exam_id: examId,
        course_id: cid,
      }))
    );
  }
}

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  // Duplicate existing exam
  if (body.duplicateFromId) {
    const { data: sourceExam } = await supabase
      .from("exams")
      .select("*")
      .eq("id", String(body.duplicateFromId))
      .single();
    if (!sourceExam) {
      return NextResponse.json({ error: "মূল এক্সাম পাওয়া যায়নি।" }, { status: 404 });
    }

    const [{ data: sourceQuestions }, { data: sourceCourseLinks }] =
      await Promise.all([
        supabase
          .from("questions")
          .select("*")
          .eq("exam_id", sourceExam.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("exam_courses")
          .select("course_id")
          .eq("exam_id", sourceExam.id),
      ]);

    const { data: clonedExam, error: cloneErr } = await supabase
      .from("exams")
      .insert({
        course_id: sourceExam.course_id,
        unit_id: sourceExam.unit_id,
        is_free_exam: sourceExam.is_free_exam,
        title: `${sourceExam.title} (কপি)`,
        instructions: sourceExam.instructions,
        live_start_at: null,
        live_end_at: null,
        duration_minutes: sourceExam.duration_minutes,
        marks_per_question: sourceExam.marks_per_question,
        negative_marking_enabled: sourceExam.negative_marking_enabled,
        negative_mark_value: sourceExam.negative_mark_value,
        shuffle_questions: sourceExam.shuffle_questions,
        shuffle_options: sourceExam.shuffle_options,
        result_policy: sourceExam.result_policy,
        is_published: false,
      })
      .select("*")
      .single();

    if (cloneErr || !clonedExam) {
      return NextResponse.json({ error: "ডুপ্লিকেট করা যায়নি।" }, { status: 500 });
    }

    const clonedCourseIds = Array.from(
      new Set([
        ...(sourceExam.course_id ? [sourceExam.course_id] : []),
        ...(sourceCourseLinks ?? []).map((l) => l.course_id),
      ])
    );
    if (!sourceExam.is_free_exam && clonedCourseIds.length > 0) {
      await syncExamCourses(supabase, clonedExam.id, clonedCourseIds);
    }

    if ((sourceQuestions ?? []).length > 0) {
      await supabase.from("questions").insert(
        (sourceQuestions ?? []).map((q, idx) => ({
          exam_id: clonedExam.id,
          question_text: q.question_text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          correct_option: q.correct_option,
          explanation: q.explanation,
          tag: q.tag,
          image_url: q.image_url,
          sort_order: idx + 1,
        }))
      );
    }

    return NextResponse.json({ exam: clonedExam });
  }

  // Create new exam + questions
  const questions = Array.isArray(body.questions) ? body.questions : [];
  if (!body.title || questions.length === 0) {
    return NextResponse.json(
      { error: "এক্সামের নাম ও কমপক্ষে ১টি প্রশ্ন থাকতে হবে।" },
      { status: 400 }
    );
  }

  const parsedStart = parseExamTimestamp(body.live_start_at);
  const parsedEnd = parseExamTimestamp(body.live_end_at);
  const parsedRelease = parseExamTimestamp(body.result_release_at);
  if (parsedStart.invalid || parsedEnd.invalid || parsedRelease.invalid) {
    return NextResponse.json(
      { error: "লাইভ সময় বা ফলাফলের সময় ফরম্যাট সঠিক নয়।" },
      { status: 400 }
    );
  }
  if (
    parsedStart.iso &&
    parsedEnd.iso &&
    new Date(parsedEnd.iso).getTime() <= new Date(parsedStart.iso).getTime()
  ) {
    return NextResponse.json(
      { error: "লাইভ শেষের সময় শুরুর সময়ের পরে হতে হবে।" },
      { status: 400 }
    );
  }

  const selectedCourseIds = normalizeCourseIds(body);
  if (!body.is_free_exam && selectedCourseIds.length === 0) {
    return NextResponse.json(
      { error: "কোর্স এক্সামের জন্য কমপক্ষে ১টি কোর্স নির্বাচন করুন।" },
      { status: 400 }
    );
  }

  const { data: exam, error } = await supabase
    .from("exams")
    .insert({
      course_id: selectedCourseIds[0] ?? null,
      unit_id: body.unit_id ? Number(body.unit_id) : null,
      is_free_exam: Boolean(body.is_free_exam),
      title: String(body.title).trim(),
      instructions: body.instructions ? String(body.instructions) : null,
      live_start_at: parsedStart.iso,
      live_end_at: parsedEnd.iso,
      duration_minutes: Number(body.duration_minutes || 20),
      marks_per_question:
        body.marks_per_question === undefined || body.marks_per_question === ""
          ? 1.125
          : Number(body.marks_per_question),
      negative_marking_enabled: Boolean(body.negative_marking_enabled ?? true),
      negative_mark_value:
        body.negative_mark_value === undefined || body.negative_mark_value === ""
          ? 0.2
          : Number(body.negative_mark_value),
      shuffle_questions: Boolean(body.shuffle_questions),
      shuffle_options: Boolean(body.shuffle_options),
      result_policy: body.result_policy || "IMMEDIATE_AFTER_END",
      result_release_at: parsedRelease.iso,
      is_published: Boolean(body.is_published ?? true),
    })
    .select("*")
    .single();

  if (error || !exam) {
    return NextResponse.json(
      { error: error?.message || "এক্সাম সেভ করা যায়নি।" },
      { status: 400 }
    );
  }

  const questionPayload = questions.map(
    (
      q: {
        question_text: string;
        option_a: string;
        option_b: string;
        option_c: string;
        option_d: string;
        correct_option: string;
        explanation?: string | null;
        tag?: string | null;
        image_url?: string | null;
      },
      idx: number
    ) => ({
      exam_id: exam.id,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      explanation: q.explanation || null,
      tag: q.tag || null,
      image_url: q.image_url || null,
      sort_order: idx + 1,
    })
  );

  const { error: qErr } = await supabase.from("questions").insert(questionPayload);
  if (qErr) {
    await supabase.from("exams").delete().eq("id", exam.id);
    return NextResponse.json({ error: qErr.message }, { status: 400 });
  }

  await syncExamCourses(supabase, exam.id, selectedCourseIds);

  return NextResponse.json({ exam, questionCount: questionPayload.length });
}

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Exam ID required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const patch: Database["public"]["Tables"]["exams"]["Update"] = {};
  if (body.title !== undefined) patch.title = String(body.title).trim();
  if (body.instructions !== undefined) patch.instructions = body.instructions || null;
  if (body.is_published !== undefined) patch.is_published = Boolean(body.is_published);
  if (body.is_free_exam !== undefined) patch.is_free_exam = Boolean(body.is_free_exam);
  const shouldSyncCourses =
    body.course_ids !== undefined ||
    body.course_id !== undefined ||
    body.is_free_exam !== undefined;
  const patchCourseIds = shouldSyncCourses ? normalizeCourseIds(body) : null;
  if (patchCourseIds !== null) {
    if (!body.is_free_exam && patchCourseIds.length === 0) {
      return NextResponse.json(
        { error: "কোর্স এক্সামের জন্য কমপক্ষে ১টি কোর্স নির্বাচন করুন।" },
        { status: 400 }
      );
    }
    patch.course_id = patchCourseIds[0] ?? null;
  }
  if (body.unit_id !== undefined) patch.unit_id = body.unit_id ? Number(body.unit_id) : null;
  if (body.duration_minutes !== undefined) patch.duration_minutes = Number(body.duration_minutes);
  if (body.marks_per_question !== undefined) patch.marks_per_question = Number(body.marks_per_question);
  if (body.negative_marking_enabled !== undefined) patch.negative_marking_enabled = Boolean(body.negative_marking_enabled);
  if (body.negative_mark_value !== undefined) patch.negative_mark_value = Number(body.negative_mark_value);
  if (body.shuffle_questions !== undefined) patch.shuffle_questions = Boolean(body.shuffle_questions);
  if (body.shuffle_options !== undefined) patch.shuffle_options = Boolean(body.shuffle_options);
  if (body.result_policy !== undefined) patch.result_policy = String(body.result_policy);
  if (body.live_start_at !== undefined) {
    const pStart = parseExamTimestamp(body.live_start_at);
    if (pStart.invalid) {
      return NextResponse.json(
        { error: "লাইভ শুরুর সময় ফরম্যাট সঠিক নয়।" },
        { status: 400 }
      );
    }
    patch.live_start_at = pStart.iso;
  }
  if (body.live_end_at !== undefined) {
    const pEnd = parseExamTimestamp(body.live_end_at);
    if (pEnd.invalid) {
      return NextResponse.json(
        { error: "লাইভ শেষের সময় ফরম্যাট সঠিক নয়।" },
        { status: 400 }
      );
    }
    patch.live_end_at = pEnd.iso;
  }
  if (
    patch.live_start_at &&
    patch.live_end_at &&
    new Date(patch.live_end_at).getTime() <= new Date(patch.live_start_at).getTime()
  ) {
    return NextResponse.json(
      { error: "লাইভ শেষের সময় শুরুর সময়ের পরে হতে হবে।" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("exams")
    .update(patch)
    .eq("id", String(body.id))
    .select("*")
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) {
    return NextResponse.json(
      { error: "এক্সামটি পাওয়া যায়নি (সম্ভবত আগে ডিলিট করা হয়েছে)।" },
      { status: 404 }
    );
  }
  if (patchCourseIds !== null) {
    await syncExamCourses(supabase, data.id, patchCourseIds);
  }
  return NextResponse.json({ exam: data });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing exam id" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("exams").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
