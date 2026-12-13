"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

interface UnitItem {
  id: number;
  name: string;
  university_id: number;
}
interface UnivItem {
  id: number;
  name: string;
  short_code: string;
}
interface ClassRow {
  id: string;
  chapter_id: string;
  title: string;
  instructor_name: string;
  class_date: string | null;
  youtube_url: string | null;
  drive_note_url: string | null;
  slide_url: string | null;
  extra_link_label: string | null;
  extra_link_url: string | null;
  linked_exam_id: string | null;
  is_free_preview: boolean;
  is_published: boolean;
  sort_order: number;
}
interface ChapterRow {
  id: string;
  subject_id: string;
  name: string;
  sort_order: number;
}
interface SubjectRow {
  id: string;
  course_id: string;
  name: string;
  sort_order: number;
}
interface CourseRow {
  id: string;
  unit_id: number;
  title: string;
  slug: string;
  description: string;
  cover_image_url: string | null;
  fee_bdt: number;
  original_fee_bdt: number | null;
  is_free: boolean;
  is_published: boolean;
}
interface ExamOption {
  id: string;
  title: string;
}

interface Props {
  isAdmin: boolean;
  universities: UnivItem[];
  units: UnitItem[];
  courses: CourseRow[];
  subjects: SubjectRow[];
  chapters: ChapterRow[];
  classes: ClassRow[];
  exams: ExamOption[];
}

export function AdminCoursesClient({
  isAdmin,
  universities,
  units,
  courses,
  subjects,
  chapters,
  classes,
  exams,
}: Props) {
  const router = useRouter();
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    courses[0]?.id ?? ""
  );

  // Add Unit / University state
  const [newUnivName, setNewUnivName] = useState("");
  const [newUnivCode, setNewUnivCode] = useState("");
  const [newUnitUnivId, setNewUnitUnivId] = useState<number>(
    universities[0]?.id ?? 1
  );
  const [newUnitName, setNewUnitName] = useState("");

  // New Course state
  const [courseTitle, setCourseTitle] = useState("");
  const [courseUnitId, setCourseUnitId] = useState<number>(units[0]?.id ?? 1);
  const [courseFee, setCourseFee] = useState("1999");
  const [courseOrigFee, setCourseOrigFee] = useState("2500");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseCoverUrl, setCourseCoverUrl] = useState("");
  const [courseIsFree, setCourseIsFree] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);

  // Edit modals state
  const [editingUniv, setEditingUniv] = useState<UnivItem | null>(null);
  const [editingUnit, setEditingUnit] = useState<UnitItem | null>(null);
  const [editingCourse, setEditingCourse] = useState<CourseRow | null>(null);
  const [editingSubject, setEditingSubject] = useState<SubjectRow | null>(null);
  const [editingChapter, setEditingChapter] = useState<ChapterRow | null>(null);
  const [editingClass, setEditingClass] = useState<ClassRow | null>(null);
  const [editingClassSubjId, setEditingClassSubjId] = useState("");

  // New Subject / Chapter / Class inputs
  const [newSubjName, setNewSubjName] = useState("");
  const [chapTargetSubjId, setChapTargetSubjId] = useState("");
  const [newChapName, setNewChapName] = useState("");

  const [clsTargetSubjId, setClsTargetSubjId] = useState("");
  const [clsTargetChapId, setClsTargetChapId] = useState("");
  const [clsTitle, setClsTitle] = useState("");
  const [clsTeacher, setClsTeacher] = useState("");
  const [clsDate, setClsDate] = useState("");
  const [clsYoutube, setClsYoutube] = useState("");
  const [clsDrive, setClsDrive] = useState("");
  const [clsSlideUrl, setClsSlideUrl] = useState("");
  const [clsExtraLabel, setClsExtraLabel] = useState("");
  const [clsExtraUrl, setClsExtraUrl] = useState("");
  const [clsExamId, setClsExamId] = useState("");
  const [clsFreePreview, setClsFreePreview] = useState(false);

  const selectCourse = (id: string) => {
    setSelectedCourseId(id);
    setChapTargetSubjId("");
    setClsTargetSubjId("");
    setClsTargetChapId("");
  };

  const courseSubjects = subjects
    .filter((s) => s.course_id === selectedCourseId)
    .sort((a, b) => a.sort_order - b.sort_order);

  const uploadPosterFile = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    setUploadingPoster(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/instructors/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "পোস্টার আপলোড হয়নি।");
      } else {
        onSuccess(data.url);
        toast.success("কোর্স পোস্টার আপলোড হয়েছে!");
      }
    } finally {
      setUploadingPoster(false);
    }
  };

  const createUniversity = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/units", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "university",
        name: newUnivName,
        short_code: newUnivCode,
      }),
    });
    if (res.ok) {
      toast.success("বিশ্ববিদ্যালয় যুক্ত হয়েছে!");
      setNewUnivName("");
      setNewUnivCode("");
      router.refresh();
    } else {
      toast.error("যুক্ত করা যায়নি।");
    }
  };

  const createUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/units", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "unit",
        university_id: newUnitUnivId,
        name: newUnitName,
      }),
    });
    if (res.ok) {
      toast.success("নতুন ইউনিট যুক্ত হয়েছে!");
      setNewUnitName("");
      router.refresh();
    } else {
      toast.error("ইউনিট তৈরি করা যায়নি।");
    }
  };

  const saveUnivEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUniv) return;
    const res = await fetch("/api/admin/units", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "university",
        id: editingUniv.id,
        name: editingUniv.name,
        short_code: editingUniv.short_code,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("বিশ্ববিদ্যালয় আপডেট হয়েছে!");
      setEditingUniv(null);
      router.refresh();
    } else {
      toast.error(data.error || "আপডেট করা যায়নি।");
    }
  };

  const deleteUniv = async (univ: UnivItem) => {
    if (!window.confirm(`"${univ.name}" মুছে ফেলতে চান?`)) return;
    const res = await fetch(`/api/admin/units?kind=university&id=${univ.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("বিশ্ববিদ্যালয় মুছে ফেলা হয়েছে");
      router.refresh();
    } else {
      toast.error(data.error || "ডিলিট করা যায়নি।");
    }
  };

  const saveUnitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;
    const res = await fetch("/api/admin/units", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "unit",
        id: editingUnit.id,
        name: editingUnit.name,
        university_id: editingUnit.university_id,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("ইউনিট আপডেট হয়েছে!");
      setEditingUnit(null);
      router.refresh();
    } else {
      toast.error(data.error || "আপডেট করা যায়নি।");
    }
  };

  const deleteUnit = async (unit: UnitItem) => {
    if (!window.confirm(`"${unit.name}" ইউনিটটি মুছে ফেলতে চান?`)) return;
    const res = await fetch(`/api/admin/units?kind=unit&id=${unit.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("ইউনিট মুছে ফেলা হয়েছে");
      router.refresh();
    } else {
      toast.error(data.error || "ডিলিট করা যায়নি।");
    }
  };

  const createCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: courseTitle,
        unit_id: courseUnitId,
        fee_bdt: Number(courseFee || 0),
        original_fee_bdt: courseOrigFee ? Number(courseOrigFee) : null,
        description: courseDesc,
        cover_image_url: courseCoverUrl.trim() || null,
        is_free: courseIsFree,
        is_published: true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("কোর্স তৈরি হয়েছে!");
      setCourseTitle("");
      setCourseDesc("");
      setCourseCoverUrl("");
      selectCourse(data.course.id);
      router.refresh();
    } else {
      toast.error(data.error || "কোর্স তৈরি করা যায়নি।");
    }
  };

  const saveCourseEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    const res = await fetch("/api/admin/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingCourse.id,
        title: editingCourse.title,
        unit_id: editingCourse.unit_id,
        fee_bdt: editingCourse.is_free ? 0 : editingCourse.fee_bdt,
        original_fee_bdt: editingCourse.is_free
          ? null
          : editingCourse.original_fee_bdt,
        is_free: editingCourse.is_free,
        description: editingCourse.description,
        cover_image_url: editingCourse.cover_image_url || null,
        is_published: editingCourse.is_published,
      }),
    });
    if (res.ok) {
      toast.success("কোর্স আপডেট হয়েছে!");
      setEditingCourse(null);
      router.refresh();
    } else {
      toast.error("আপডেট ব্যর্থ হয়েছে।");
    }
  };

  const deleteCourse = async (course: CourseRow) => {
    if (
      !window.confirm(
        `আপনি কি "${course.title}" কোর্স এবং এর ভেতরের সব বিষয়/অধ্যায়/ক্লাস মুছে ফেলতে চান?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/courses?id=${course.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("কোর্স ডিলিট হয়েছে!");
      if (selectedCourseId === course.id) {
        setSelectedCourseId("");
      }
      router.refresh();
    } else {
      toast.error("ডিলিট করা যায়নি।");
    }
  };

  const toggleCoursePublish = async (course: CourseRow) => {
    const res = await fetch("/api/admin/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: course.id,
        is_published: !course.is_published,
      }),
    });
    if (res.ok) {
      toast.success(course.is_published ? "হাইড করা হয়েছে" : "প্রকাশিত হয়েছে");
      router.refresh();
    }
  };

  const addSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !newSubjName.trim()) return;
    const res = await fetch("/api/admin/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "subject",
        course_id: selectedCourseId,
        name: newSubjName,
        sort_order: courseSubjects.length + 1,
      }),
    });
    if (res.ok) {
      toast.success("বিষয় যুক্ত হয়েছে!");
      setNewSubjName("");
      router.refresh();
    }
  };

  const saveSubjectEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;
    const res = await fetch("/api/admin/curriculum", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "subject",
        id: editingSubject.id,
        name: editingSubject.name,
      }),
    });
    if (res.ok) {
      toast.success("বিষয় আপডেট হয়েছে!");
      setEditingSubject(null);
      router.refresh();
    }
  };

  const addChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapTargetSubjId || !newChapName.trim()) return;
    const count = chapters.filter((c) => c.subject_id === chapTargetSubjId).length;
    const res = await fetch("/api/admin/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "chapter",
        subject_id: chapTargetSubjId,
        name: newChapName,
        sort_order: count + 1,
      }),
    });
    if (res.ok) {
      toast.success("অধ্যায় যুক্ত হয়েছে!");
      setNewChapName("");
      router.refresh();
    }
  };

  const saveChapterEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChapter) return;
    const res = await fetch("/api/admin/curriculum", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "chapter",
        id: editingChapter.id,
        name: editingChapter.name,
        subject_id: editingChapter.subject_id,
      }),
    });
    if (res.ok) {
      toast.success("অধ্যায় আপডেট হয়েছে!");
      setEditingChapter(null);
      router.refresh();
    }
  };

  const addClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsTargetChapId || !clsTitle.trim()) return;
    const count = classes.filter((c) => c.chapter_id === clsTargetChapId).length;
    const res = await fetch("/api/admin/curriculum", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "class",
        chapter_id: clsTargetChapId,
        title: clsTitle,
        instructor_name: clsTeacher,
        class_date: clsDate || null,
        youtube_url: clsYoutube || null,
        drive_note_url: clsDrive || null,
        slide_url: clsSlideUrl || null,
        extra_link_label: clsExtraLabel || null,
        extra_link_url: clsExtraUrl || null,
        linked_exam_id: clsExamId || null,
        is_free_preview: clsFreePreview,
        is_published: true,
        sort_order: count + 1,
      }),
    });
    if (res.ok) {
      toast.success("ক্লাস যুক্ত হয়েছে!");
      setClsTitle("");
      setClsYoutube("");
      setClsDrive("");
      setClsSlideUrl("");
      setClsExtraLabel("");
      setClsExtraUrl("");
      setClsExamId("");
      router.refresh();
    }
  };

  const saveClassEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass) return;
    const res = await fetch("/api/admin/curriculum", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "class",
        ...editingClass,
      }),
    });
    if (res.ok) {
      toast.success("ক্লাস আপডেট হয়েছে!");
      setEditingClass(null);
      router.refresh();
    }
  };

  const moveOrder = async (
    table: "subjects" | "chapters",
    list: { id: string; sort_order: number }[],
    index: number,
    dir: -1 | 1
  ) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    const items = copy.map((item, i) => ({ id: item.id, sort_order: i + 1 }));
    await fetch("/api/admin/curriculum", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "reorder", table, items }),
    });
    toast.success("ক্রম আপডেট হয়েছে!");
    router.refresh();
  };

  const toggleClassPublish = async (cls: ClassRow) => {
    await fetch("/api/admin/curriculum", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "class",
        id: cls.id,
        is_published: !cls.is_published,
      }),
    });
    router.refresh();
  };

  const deleteItem = async (
    table: "subjects" | "chapters" | "classes",
    id: string
  ) => {
    if (!window.confirm("আপনি কি নিশ্চিতভাবে এটি মুছে ফেলতে চান?")) return;
    await fetch(`/api/admin/curriculum?table=${table}&id=${id}`, {
      method: "DELETE",
    });
    toast.success("মুছে ফেলা হয়েছে");
    router.refresh();
  };

  const courseChapters = chapters.filter((ch) =>
    courseSubjects.some((s) => s.id === ch.subject_id)
  );
  const clsSubjectChapters = clsTargetSubjId
    ? courseChapters
        .filter((ch) => ch.subject_id === clsTargetSubjId)
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];
  const editingClassChapters = editingClassSubjId
    ? courseChapters
        .filter((ch) => ch.subject_id === editingClassSubjId)
        .sort((a, b) => a.sort_order - b.sort_order)
    : courseChapters;

  return (
    <div className="space-y-8">
      {/* Codeless University & Unit Expansion (with Edit & Delete) */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
            <form onSubmit={createUniversity} className="space-y-3">
              <h2 className="font-bold text-[#0F3D6E] text-sm">
                নতুন বিশ্ববিদ্যালয় যোগ (কোডিং ছাড়াই)
              </h2>
              <div className="flex gap-2">
                <input
                  required
                  placeholder="যেমন: ঢাকা বিশ্ববিদ্যালয়"
                  value={newUnivName}
                  onChange={(e) => setNewUnivName(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  required
                  placeholder="DU"
                  value={newUnivCode}
                  onChange={(e) => setNewUnivCode(e.target.value)}
                  className="w-20 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F3D6E] text-white text-xs font-bold"
                >
                  যোগ
                </button>
              </div>
            </form>
            {universities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {universities.map((u) => (
                  <div
                    key={u.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span className="font-bold text-[#0F3D6E]">
                      {u.short_code} · {u.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingUniv(u)}
                      className="text-[#0284C7] hover:text-[#0F3D6E]"
                      title="বিশ্ববিদ্যালয় এডিট"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUniv(u)}
                      className="text-red-600 hover:text-red-800"
                      title="বিশ্ববিদ্যালয় ডিলিট"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
            <form onSubmit={createUnit} className="space-y-3">
              <h2 className="font-bold text-[#0F3D6E] text-sm">
                নতুন ইউনিট যোগ (A, B, C, D...)
              </h2>
              <div className="flex gap-2">
                <select
                  value={newUnitUnivId}
                  onChange={(e) => setNewUnitUnivId(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.short_code}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="যেমন: A ইউনিট"
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
                >
                  যোগ
                </button>
              </div>
            </form>
            {units.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {units.map((un) => (
                  <div
                    key={un.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50/70 border border-sky-200 text-xs"
                  >
                    <span className="font-semibold text-[#0F3D6E]">
                      {universities.find((u) => u.id === un.university_id)?.short_code
                        ? `${universities.find((u) => u.id === un.university_id)?.short_code} · `
                        : ""}
                      {un.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingUnit(un)}
                      className="text-[#0284C7] hover:text-[#0F3D6E]"
                      title="ইউনিট এডিট"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUnit(un)}
                      className="text-red-600 hover:text-red-800"
                      title="ইউনিট ডিলিট"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Course Creation + Selection (with Edit & Delete) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={createCourse}
          className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3"
        >
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-[#38B6FF]" />
            নতুন কোর্স তৈরি করুন
          </h2>
          <input
            required
            placeholder="কোর্সের নাম (যেমন: JU D ইউনিট ফুল কোর্স)"
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={courseUnitId}
            onChange={(e) => setCourseUnitId(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="ফি (৳)"
              disabled={courseIsFree}
              value={courseIsFree ? "0" : courseFee}
              onChange={(e) => setCourseFee(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="number"
              placeholder="আগের ফি (ঐচ্ছিক)"
              disabled={courseIsFree}
              value={courseOrigFee}
              onChange={(e) => setCourseOrigFee(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <input
              type="checkbox"
              checked={courseIsFree}
              onChange={(e) => setCourseIsFree(e.target.checked)}
            />
            এটি একটি ফ্রি কোর্স
          </label>
          <textarea
            rows={2}
            placeholder="সংক্ষিপ্ত বিবরণ"
            value={courseDesc}
            onChange={(e) => setCourseDesc(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="space-y-1.5">
            <input
              placeholder="কোর্স পোস্টার URL (ঐচ্ছিক)"
              value={courseCoverUrl}
              onChange={(e) => setCourseCoverUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-[#0F3D6E] cursor-pointer hover:bg-sky-100">
              {uploadingPoster ? "আপলোড হচ্ছে..." : "পোস্টার ছবি আপলোড করুন"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingPoster}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadPosterFile(f, (url) => setCourseCoverUrl(url));
                }}
              />
            </label>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm"
          >
            কোর্স সেভ করুন
          </button>
        </form>

        {/* Course Selector + Edit / Publish / Delete */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
          <h2 className="font-bold text-[#0F3D6E]">
            বিদ্যমান কোর্স (সিলেক্ট করে ক্লাস যোগ করুন বা এডিট/ডিলিট করুন)
          </h2>
          <div className="space-y-2">
            {courses.map((c) => {
              const selected = c.id === selectedCourseId;
              return (
                <div
                  key={c.id}
                  onClick={() => selectCourse(c.id)}
                  className={`cursor-pointer p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition-colors ${
                    selected
                      ? "bg-sky-50 border-[#38B6FF]"
                      : "bg-slate-50/50 border-slate-200 hover:bg-sky-50/40"
                  }`}
                >
                  <div>
                    <p className="font-bold text-sm text-[#0F3D6E]">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      {c.is_free ? "ফ্রি" : `৳${c.fee_bdt}`} ·{" "}
                      {c.is_published ? "প্রকাশিত" : "লুকানো"}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setEditingCourse(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-xs font-bold text-[#0284C7]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      এডিট
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCoursePublish(c)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700"
                    >
                      {c.is_published ? "হাইড" : "পাবলিশ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCourse(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200 text-xs font-bold text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ডিলিট
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subject -> Chapter -> Class Builder */}
      {selectedCourseId && (
        <div className="rounded-3xl bg-white border border-sky-100 p-5 sm:p-6 space-y-6">
          <h2 className="text-lg font-bold text-[#0F3D6E]">
            বিষয়, অধ্যায় ও ক্লাস ম্যানেজার
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Add Subject */}
            <form
              onSubmit={addSubject}
              className="rounded-2xl bg-sky-50/60 border border-sky-100 p-4 space-y-2.5"
            >
              <h3 className="font-bold text-xs text-[#0F3D6E]">
                ১. বিষয় যোগ (যেমন: জীববিজ্ঞান)
              </h3>
              <input
                required
                placeholder="বিষয়ের নাম"
                value={newSubjName}
                onChange={(e) => setNewSubjName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#0F3D6E] text-white font-bold text-xs"
              >
                বিষয় যোগ করুন
              </button>
            </form>

            {/* Add Chapter */}
            <form
              onSubmit={addChapter}
              className="rounded-2xl bg-sky-50/60 border border-sky-100 p-4 space-y-2.5"
            >
              <h3 className="font-bold text-xs text-[#0F3D6E]">
                ২. অধ্যায় যোগ
              </h3>
              <select
                required
                value={chapTargetSubjId}
                onChange={(e) => {
                  const val = e.target.value;
                  setChapTargetSubjId(val);
                  setClsTargetSubjId(val);
                  setClsTargetChapId("");
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option value="">বিষয় বাছাই করুন</option>
                {courseSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="অধ্যায়ের নাম"
                value={newChapName}
                onChange={(e) => setNewChapName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#0F3D6E] text-white font-bold text-xs"
              >
                অধ্যায় যোগ করুন
              </button>
            </form>

            {/* Add Class */}
            <form
              onSubmit={addClass}
              className="rounded-2xl bg-sky-50/60 border border-sky-100 p-4 space-y-2"
            >
              <h3 className="font-bold text-xs text-[#0F3D6E]">
                ৩. ক্লাস লিঙ্ক যোগ (YouTube + Drive)
              </h3>
              <select
                required
                value={clsTargetSubjId}
                onChange={(e) => {
                  setClsTargetSubjId(e.target.value);
                  setClsTargetChapId("");
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              >
                <option value="">বিষয় বাছাই করুন</option>
                {courseSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                required
                disabled={!clsTargetSubjId}
                value={clsTargetChapId}
                onChange={(e) => setClsTargetChapId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm disabled:bg-slate-100 disabled:text-slate-400"
              >
                <option value="">
                  {clsTargetSubjId
                    ? clsSubjectChapters.length > 0
                      ? "অধ্যায় বাছাই করুন"
                      : "এই বিষয়ে কোনো অধ্যায় নেই"
                    : "আগে বিষয় বাছাই করুন"}
                </option>
                {clsSubjectChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="ক্লাসের নাম"
                value={clsTitle}
                onChange={(e) => setClsTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="শিক্ষকের নাম"
                  value={clsTeacher}
                  onChange={(e) => setClsTeacher(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="date"
                  value={clsDate}
                  onChange={(e) => setClsDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
              <input
                placeholder="YouTube Unlisted URL (ফাঁকা রাখলে 'শিগগির আসছে')"
                value={clsYoutube}
                onChange={(e) => setClsYoutube(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <input
                placeholder="Google Drive নোট URL"
                value={clsDrive}
                onChange={(e) => setClsDrive(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <input
                placeholder="স্লাইড লিংক URL (Google Slides / PDF — ঐচ্ছিক)"
                value={clsSlideUrl}
                onChange={(e) => setClsSlideUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="অপশনাল লিংক নাম (যেমন: শিট/স্লাইড)"
                  value={clsExtraLabel}
                  onChange={(e) => setClsExtraLabel(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  placeholder="অপশনাল লিংক URL (ঐচ্ছিক)"
                  value={clsExtraUrl}
                  onChange={(e) => setClsExtraUrl(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
              </div>
              <select
                value={clsExamId}
                onChange={(e) => setClsExamId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="">লিঙ্কড এক্সাম (ঐচ্ছিক)</option>
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.title}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={clsFreePreview}
                  onChange={(e) => setClsFreePreview(e.target.checked)}
                />
                ফ্রি ডেমো হিসেবে আনলক রাখুন
              </label>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#38B6FF] text-white font-bold text-xs"
              >
                ক্লাস যোগ করুন
              </button>
            </form>
          </div>

          {/* Tree Display with Edit, Reorder, Publish/Hide & Delete */}
          <div className="space-y-4">
            {courseSubjects.map((subj, sIdx) => {
              const subChaps = chapters
                .filter((ch) => ch.subject_id === subj.id)
                .sort((a, b) => a.sort_order - b.sort_order);

              return (
                <div
                  key={subj.id}
                  className="rounded-2xl border border-sky-200 overflow-hidden"
                >
                  <div className="bg-sky-100/70 px-4 py-2.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0F3D6E]">{subj.name}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingSubject(subj)}
                        className="p-1 rounded text-[#0284C7] hover:bg-white"
                        title="বিষয় এডিট"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          moveOrder("subjects", courseSubjects, sIdx, -1)
                        }
                        className="p-1 rounded hover:bg-white"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          moveOrder("subjects", courseSubjects, sIdx, 1)
                        }
                        className="p-1 rounded hover:bg-white"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem("subjects", subj.id)}
                        className="p-1 rounded text-red-600 hover:bg-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3 bg-white">
                    {subChaps.map((ch, cIdx) => {
                      const chClasses = classes
                        .filter((cls) => cls.chapter_id === ch.id)
                        .sort((a, b) => a.sort_order - b.sort_order);

                      return (
                        <div
                          key={ch.id}
                          className="rounded-xl border border-slate-200 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-slate-800">
                              {ch.name}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingChapter(ch)}
                                className="p-1 rounded text-[#0284C7] hover:bg-slate-100"
                                title="অধ্যায় এডিট"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  moveOrder("chapters", subChaps, cIdx, -1)
                                }
                                className="p-1 rounded hover:bg-slate-100"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  moveOrder("chapters", subChaps, cIdx, 1)
                                }
                                className="p-1 rounded hover:bg-slate-100"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteItem("chapters", ch.id)}
                                className="p-1 rounded text-red-600 hover:bg-slate-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            {chClasses.map((cls) => (
                              <div
                                key={cls.id}
                                className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-lg text-xs"
                              >
                                <div>
                                  <span className="font-bold text-slate-800">
                                    {cls.title}
                                  </span>
                                  <span className="text-slate-500 ml-2">
                                    ({cls.youtube_url ? "YT ✓" : "YT ✕"} ·{" "}
                                    {cls.drive_note_url ? "Note ✓" : "Note ✕"}
                                    {cls.slide_url ? " · Slide ✓" : ""}
                                    {cls.extra_link_url ? " · Extra ✓" : ""})
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingClassSubjId(subj.id);
                                      setEditingClass(cls);
                                    }}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-sky-200 font-semibold text-[#0284C7]"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                    এডিট
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleClassPublish(cls)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-200 font-semibold"
                                  >
                                    {cls.is_published ? (
                                      <>
                                        <Eye className="h-3.5 w-3.5 text-emerald-600" />
                                        পাবলিশড
                                      </>
                                    ) : (
                                      <>
                                        <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                                        হাইড
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteItem("classes", cls.id)}
                                    className="text-red-600 p-1"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit University Modal */}
      {editingUniv && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveUnivEdit}
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">বিশ্ববিদ্যালয় এডিট</h3>
            <input
              required
              value={editingUniv.name}
              onChange={(e) =>
                setEditingUniv({ ...editingUniv, name: e.target.value })
              }
              placeholder="বিশ্ববিদ্যালয়ের নাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={editingUniv.short_code}
              onChange={(e) =>
                setEditingUniv({ ...editingUniv, short_code: e.target.value })
              }
              placeholder="শর্ট কোড (যেমন: JU)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUniv(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Unit Modal */}
      {editingUnit && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveUnitEdit}
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">ইউনিট এডিট</h3>
            <select
              value={editingUnit.university_id}
              onChange={(e) =>
                setEditingUnit({
                  ...editingUnit,
                  university_id: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.short_code} · {u.name}
                </option>
              ))}
            </select>
            <input
              required
              value={editingUnit.name}
              onChange={(e) =>
                setEditingUnit({ ...editingUnit, name: e.target.value })
              }
              placeholder="ইউনিটের নাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUnit(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Course Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveCourseEdit}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">কোর্স এডিট</h3>
            <input
              required
              value={editingCourse.title}
              onChange={(e) =>
                setEditingCourse({ ...editingCourse, title: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={editingCourse.unit_id}
              onChange={(e) =>
                setEditingCourse({
                  ...editingCourse,
                  unit_id: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                disabled={editingCourse.is_free}
                value={editingCourse.is_free ? 0 : editingCourse.fee_bdt}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    fee_bdt: Number(e.target.value),
                  })
                }
                placeholder="ফি (৳)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                disabled={editingCourse.is_free}
                value={
                  editingCourse.is_free
                    ? ""
                    : editingCourse.original_fee_bdt ?? ""
                }
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    original_fee_bdt: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                placeholder="আগের ফি"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={editingCourse.is_free}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    is_free: e.target.checked,
                  })
                }
              />
              ফ্রি কোর্স
            </label>
            <div className="space-y-1.5">
              <input
                value={editingCourse.cover_image_url || ""}
                onChange={(e) =>
                  setEditingCourse({
                    ...editingCourse,
                    cover_image_url: e.target.value || null,
                  })
                }
                placeholder="কোর্স পোস্টার URL (যেমন: /courses/...)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-[#0F3D6E] cursor-pointer hover:bg-sky-100">
                {uploadingPoster ? "আপলোড হচ্ছে..." : "নতুন পোস্টার আপলোড করুন"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingPoster}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f)
                      uploadPosterFile(f, (url) =>
                        setEditingCourse((prev) =>
                          prev ? { ...prev, cover_image_url: url } : null
                        )
                      );
                  }}
                />
              </label>
            </div>
            <textarea
              rows={3}
              value={editingCourse.description}
              onChange={(e) =>
                setEditingCourse({
                  ...editingCourse,
                  description: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Subject Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveSubjectEdit}
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">বিষয় এডিট</h3>
            <input
              required
              value={editingSubject.name}
              onChange={(e) =>
                setEditingSubject({ ...editingSubject, name: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Chapter Modal */}
      {editingChapter && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveChapterEdit}
            className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">অধ্যায় এডিট</h3>
            <select
              value={editingChapter.subject_id}
              onChange={(e) =>
                setEditingChapter({
                  ...editingChapter,
                  subject_id: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {courseSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              required
              value={editingChapter.name}
              onChange={(e) =>
                setEditingChapter({ ...editingChapter, name: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingChapter(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Class Modal */}
      {editingClass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveClassEdit}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">ক্লাস এডিট</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={editingClassSubjId}
                onChange={(e) => {
                  const sid = e.target.value;
                  setEditingClassSubjId(sid);
                  const firstChap = courseChapters.find(
                    (ch) => ch.subject_id === sid
                  );
                  if (firstChap) {
                    setEditingClass({
                      ...editingClass,
                      chapter_id: firstChap.id,
                    });
                  }
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                {courseSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                required
                value={editingClass.chapter_id}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    chapter_id: e.target.value,
                  })
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              >
                {editingClassChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              required
              value={editingClass.title}
              onChange={(e) =>
                setEditingClass({ ...editingClass, title: e.target.value })
              }
              placeholder="ক্লাসের নাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={editingClass.instructor_name}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    instructor_name: e.target.value,
                  })
                }
                placeholder="শিক্ষক"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="date"
                value={editingClass.class_date || ""}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    class_date: e.target.value || null,
                  })
                }
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <input
              value={editingClass.youtube_url || ""}
              onChange={(e) =>
                setEditingClass({
                  ...editingClass,
                  youtube_url: e.target.value || null,
                })
              }
              placeholder="YouTube URL"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              value={editingClass.drive_note_url || ""}
              onChange={(e) =>
                setEditingClass({
                  ...editingClass,
                  drive_note_url: e.target.value || null,
                })
              }
              placeholder="Google Drive নোট URL"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              value={editingClass.slide_url || ""}
              onChange={(e) =>
                setEditingClass({
                  ...editingClass,
                  slide_url: e.target.value || null,
                })
              }
              placeholder="স্লাইড লিংক URL (Google Slides / PDF)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={editingClass.extra_link_label || ""}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    extra_link_label: e.target.value || null,
                  })
                }
                placeholder="অপশনাল লিংক নাম (শিট/স্লাইড)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                value={editingClass.extra_link_url || ""}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    extra_link_url: e.target.value || null,
                  })
                }
                placeholder="অপশনাল লিংক URL"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <select
              value={editingClass.linked_exam_id || ""}
              onChange={(e) =>
                setEditingClass({
                  ...editingClass,
                  linked_exam_id: e.target.value || null,
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            >
              <option value="">লিঙ্কড এক্সাম নেই</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={editingClass.is_free_preview}
                onChange={(e) =>
                  setEditingClass({
                    ...editingClass,
                    is_free_preview: e.target.checked,
                  })
                }
              />
              ফ্রি ডেমো হিসেবে আনলক
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingClass(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#38B6FF] text-white text-xs font-bold"
              >
                সেভ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
