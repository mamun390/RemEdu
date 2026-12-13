"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Lock,
  MessageCircle,
  Play,
  Presentation,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { buildCoursePurchaseWhatsappUrl } from "@/lib/whatsapp";

export interface ClassCardData {
  id: string;
  title: string;
  instructor_name: string;
  class_date: string | null;
  youtube_url: string | null;
  drive_note_url: string | null;
  slide_url?: string | null;
  extra_link_label?: string | null;
  extra_link_url?: string | null;
  linked_exam_id: string | null;
  is_free_preview: boolean;
  isLocked: boolean;
  isWatched: boolean;
}

export interface ChapterData {
  id: string;
  name: string;
  classes: ClassCardData[];
}

export interface SubjectData {
  id: string;
  name: string;
  chapters: ChapterData[];
}

interface Props {
  courseTitle: string;
  subjects: SubjectData[];
  whatsappPrimary: string;
  userPhone: string | null;
  isLoggedIn: boolean;
  hasAccess: boolean;
}

export function CourseCurriculumClient({
  courseTitle,
  subjects,
  whatsappPrimary,
  userPhone,
  isLoggedIn,
  hasAccess,
}: Props) {
  const [activeSubjectId, setActiveSubjectId] = useState<string>(
    subjects[0]?.id ?? ""
  );
  const [watchedSet, setWatchedSet] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const s of subjects) {
      for (const ch of s.chapters) {
        for (const c of ch.classes) {
          if (c.isWatched) initial.add(c.id);
        }
      }
    }
    return initial;
  });

  const activeSubject =
    subjects.find((s) => s.id === activeSubjectId) ?? subjects[0];

  const handleToggleWatched = async (classId: string) => {
    if (!isLoggedIn) {
      toast.info("প্রগ্রেস সেভ করতে লগইন করুন।");
      return;
    }

    setWatchedSet((prev) => {
      const next = new Set(prev);
      if (next.has(classId)) next.delete(classId);
      else next.add(classId);
      return next;
    });

    const res = await fetch(`/api/classes/${classId}/watched`, {
      method: "POST",
    });
    if (!res.ok) {
      toast.error("প্রগ্রেস আপডেট করা যায়নি।");
    }
  };

  if (subjects.length === 0) {
    return (
      <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-8 text-center text-slate-600">
        এই কোর্সের ক্লাস ও নোট শিগগিরই যুক্ত করা হবে।
      </div>
    );
  }

  const buyUrl = buildCoursePurchaseWhatsappUrl(
    whatsappPrimary,
    courseTitle,
    userPhone
  );

  return (
    <div className="space-y-6">
      {/* Subject Tabs */}
      <div className="flex flex-wrap gap-2">
        {subjects.map((subj) => {
          const active = subj.id === activeSubject?.id;
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => setActiveSubjectId(subj.id)}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                active
                  ? "bg-[#38B6FF] text-white shadow-sm"
                  : "bg-sky-50 text-[#0F3D6E] border border-sky-100 hover:bg-sky-100"
              }`}
            >
              {subj.name}
            </button>
          );
        })}
      </div>

      {/* Chapters & Class Cards */}
      {activeSubject && (
        <div className="space-y-5">
          {activeSubject.chapters.map((chapter) => (
            <div
              key={chapter.id}
              className="rounded-2xl border border-sky-100 bg-white overflow-hidden shadow-xs"
            >
              <div className="bg-sky-50/80 px-5 py-3.5 border-b border-sky-100 flex items-center justify-between">
                <h3 className="font-bold text-[#0F3D6E] text-base">
                  {chapter.name}
                </h3>
                <span className="text-xs font-semibold text-[#0284C7]">
                  {chapter.classes.length}টি ক্লাস
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {chapter.classes.map((cls, idx) => {
                  const isWatched = watchedSet.has(cls.id);
                  return (
                    <div
                      key={cls.id}
                      className="p-4 sm:p-5 flex flex-col gap-3.5 hover:bg-sky-50/20 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0F3D6E] text-xs font-bold">
                              ক্লাস {idx + 1}
                            </span>
                            {cls.is_free_preview && !hasAccess && (
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                                ফ্রি ডেমো
                              </span>
                            )}
                            {cls.class_date && (
                              <span className="text-xs text-slate-500">
                                {new Date(cls.class_date).toLocaleDateString("bn-BD")}
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-slate-900 text-base">
                            {cls.title}
                          </h4>
                          {cls.instructor_name && (
                            <p className="text-xs text-slate-600 inline-flex items-center gap-1">
                              <UserCheck className="h-3.5 w-3.5 text-[#38B6FF]" />
                              শিক্ষক: {cls.instructor_name}
                            </p>
                          )}
                        </div>

                        {!cls.isLocked && (
                          <button
                            type="button"
                            onClick={() => handleToggleWatched(cls.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors shrink-0 ${
                              isWatched
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-white border-slate-200 text-slate-600 hover:border-[#38B6FF]"
                            }`}
                          >
                            {isWatched ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-400" />
                            )}
                            দেখা হয়েছে
                          </button>
                        )}
                      </div>

                      {cls.isLocked ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3">
                          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600">
                            <Lock className="h-4 w-4 text-amber-600" />
                            এই ক্লাস ও নোট দেখতে কোর্সে এনরোল থাকতে হবে
                          </span>
                          <a
                            href={buyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs shadow-xs"
                          >
                            <MessageCircle className="h-4 w-4" />
                            কোর্স কিনুন
                          </a>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2.5">
                          {cls.youtube_url ? (
                            <a
                              href={cls.youtube_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D6E] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors"
                            >
                              <Play className="h-4 w-4 fill-current" />
                              ▶ ক্লাস দেখুন
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 font-semibold text-sm cursor-not-allowed">
                              <Play className="h-4 w-4" />
                              শিগগির আসছে
                            </span>
                          )}

                          {cls.drive_note_url ? (
                            <a
                              href={cls.drive_note_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0F3D6E] border border-sky-200 font-bold text-sm transition-colors"
                            >
                              <FileText className="h-4 w-4 text-[#0284C7]" />
                              নোট দেখুন
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 font-semibold text-sm cursor-not-allowed">
                              <FileText className="h-4 w-4" />
                              শিগগির আসছে
                            </span>
                          )}

                          {cls.slide_url && (
                            <a
                              href={cls.slide_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-sm transition-colors"
                            >
                              <Presentation className="h-4 w-4 text-amber-600" />
                              স্লাইড দেখুন
                            </a>
                          )}

                          {cls.extra_link_url && (
                            <a
                              href={cls.extra_link_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-900 border border-violet-200 font-bold text-sm transition-colors"
                            >
                              <ExternalLink className="h-4 w-4 text-violet-600" />
                              {cls.extra_link_label?.trim() || "অতিরিক্ত রিসোর্স"}
                            </a>
                          )}

                          {cls.linked_exam_id && (
                            <Link
                              href={`/exam/${cls.linked_exam_id}`}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors"
                            >
                              <ClipboardCheck className="h-4 w-4" />
                              এক্সাম দিন
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
