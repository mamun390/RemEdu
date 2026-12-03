"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  Ban,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  KeyRound,
  Phone,
  PlayCircle,
  Save,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

interface Props {
  student: {
    id: string;
    name: string;
    phone: string;
    college_name: string | null;
    hsc_year: string | null;
    role: string;
    is_blocked: boolean;
    is_approved: boolean;
    created_at: string;
    recoverable_password: string | null;
  };
  courses: { id: string; title: string }[];
  enrolledCourses: { course_id: string; title: string; enrolled_at: string }[];
  requests: {
    id: string;
    request_code: string;
    course_title: string;
    status: string;
    created_at: string;
  }[];
  attempts: {
    id: string;
    exam_id: string;
    exam_title: string;
    is_official_live: boolean;
    final_score: number;
    correct_count: number;
    wrong_count: number;
    skipped_count: number;
    submitted_at: string | null;
  }[];
  watchedClasses: {
    class_id: string;
    title: string;
    watched_at: string;
  }[];
  studyLogs: {
    id: string;
    course_title: string;
    subject_name: string | null;
    chapter_name: string | null;
    topic_name: string;
    summary_paragraph: string;
    study_date: string;
  }[];
}

export function AdminStudentDetailClient({
  student,
  courses,
  enrolledCourses,
  requests,
  attempts,
  watchedClasses,
  studyLogs,
}: Props) {
  const router = useRouter();

  const [name, setName] = useState(student.name);
  const [phone, setPhone] = useState(student.phone);
  const [college, setCollege] = useState(student.college_name || "");
  const [hscYear, setHscYear] = useState(student.hsc_year || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [showPass, setShowPass] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [resettingPass, setResettingPass] = useState(false);

  const [addCourseId, setAddCourseId] = useState(courses[0]?.id ?? "");

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "updateProfile",
          userId: student.id,
          name,
          phone,
          college_name: college,
          hsc_year: hscYear,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "আপডেট করা যায়নি।");
      } else {
        toast.success("স্টুডেন্টের তথ্য ও ফোন নম্বর আপডেট হয়েছে!");
        router.refresh();
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResettingPass(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resetPassword",
          userId: student.id,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "পাসওয়ার্ড পরিবর্তন করা যায়নি।");
      } else {
        toast.success(`নতুন পাসওয়ার্ড সেট হয়েছে: ${data.plainPassword}`);
        setNewPassword("");
        setShowPass(true);
        router.refresh();
      }
    } finally {
      setResettingPass(false);
    }
  };

  const enrollInCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addCourseId) return;
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "enroll",
        phone: student.phone,
        courseId: addCourseId,
      }),
    });
    if (res.ok) {
      toast.success("কোর্সে এনরোল করা হয়েছে!");
      router.refresh();
    } else {
      toast.error("এনরোল করা যায়নি।");
    }
  };

  const revokeCourse = async (courseId: string) => {
    await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "revoke",
        userId: student.id,
        courseId,
      }),
    });
    toast.success("কোর্স এনরোলমেন্ট বাতিল হয়েছে");
    router.refresh();
  };

  const toggleBlock = async () => {
    await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggleBlock",
        userId: student.id,
        is_blocked: !student.is_blocked,
      }),
    });
    toast.success(
      student.is_blocked ? "অ্যাকাউন্ট আনব্লক হয়েছে" : "অ্যাকাউন্ট ব্লক হয়েছে"
    );
    router.refresh();
  };

  const changeRole = async (role: string) => {
    await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "setRole", userId: student.id, role }),
    });
    toast.success("রোল পরিবর্তন হয়েছে");
    router.refresh();
  };

  const removeStudent = async () => {
    if (
      !window.confirm(
        `আপনি কি "${student.name}" (${student.phone})-কে সম্পূর্ণ রিমুভ করতে চান?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/students?userId=${student.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "রিমুভ করা যায়নি।");
    } else {
      toast.success("স্টুডেন্ট রিমুভ করা হয়েছে।");
      router.push("/admin/students");
      router.refresh();
    }
  };

  const avgScore =
    attempts.length > 0
      ? (
          attempts.reduce((acc, a) => acc + Number(a.final_score), 0) /
          attempts.length
        ).toFixed(2)
      : "0.00";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            সব স্টুডেন্ট তালিকায় ফিরুন
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#0F3D6E]">{student.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-[#0F3D6E] text-xs font-bold">
              {student.role}
            </span>
            {!student.is_approved && student.role === "STUDENT" && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                পেন্ডিং অ্যাপ্রুভাল
              </span>
            )}
            {student.is_blocked && (
              <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                ব্লকড
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={student.role}
            onChange={(e) => changeRole(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
          >
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button
            type="button"
            onClick={toggleBlock}
            className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold border ${
              student.is_blocked
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-amber-50 border-amber-200 text-amber-800"
            }`}
          >
            <Ban className="h-3.5 w-3.5" />
            {student.is_blocked ? "আনব্লক" : "ব্লক"}
          </button>
          <button
            type="button"
            onClick={removeStudent}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            স্টুডেন্ট রিমুভ
          </button>
        </div>
      </div>

      {/* Activity Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-sky-100 p-4">
          <p className="text-xs text-slate-500">এনরোল্ড কোর্স</p>
          <p className="text-2xl font-bold text-[#0F3D6E]">
            {enrolledCourses.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4">
          <p className="text-xs text-slate-500">মোট এক্সাম দিয়েছে</p>
          <p className="text-2xl font-bold text-[#0284C7]">{attempts.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4">
          <p className="text-xs text-slate-500">গড় নম্বর</p>
          <p className="text-2xl font-bold text-emerald-600">{avgScore}</p>
        </div>
        <div className="rounded-2xl bg-white border border-sky-100 p-4">
          <p className="text-xs text-slate-500">ক্লাস / স্টাডি লগ</p>
          <p className="text-2xl font-bold text-[#0F3D6E]">
            {watchedClasses.length} / {studyLogs.length}
          </p>
        </div>
      </div>

      {/* Credentials, Phone Edit & Password Reset */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={saveProfile}
          className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3"
        >
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
            <Phone className="h-4 w-4 text-[#38B6FF]" />
            তথ্য ও মোবাইল নম্বর এডিট
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600">নাম</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">
                মোবাইল নম্বর (এডিটেবল)
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-sky-200 bg-sky-50/40 text-sm font-bold text-[#0F3D6E]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">কলেজ</label>
              <input
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600">HSC সাল</label>
              <input
                value={hscYear}
                onChange={(e) => setHscYear(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F3D6E] hover:bg-[#0284C7] text-white font-bold text-xs"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? "সেভ হচ্ছে..." : "তথ্য ও ফোন আপডেট করুন"}
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-4">
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#38B6FF]" />
            পাসওয়ার্ড দেখুন ও রিসেট করুন
          </h2>

          <div className="rounded-xl bg-sky-50 border border-sky-100 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <span className="text-slate-500 block">বর্তমান পাসওয়ার্ড:</span>
              {student.recoverable_password ? (
                <span className="font-bold text-sm text-[#0F3D6E]">
                  {showPass ? student.recoverable_password : "••••••••"}
                </span>
              ) : (
                <span className="text-slate-500 font-semibold">
                  রিসেট করে নতুন পাসওয়ার্ড সেট করলে এখানে দেখা যাবে
                </span>
              )}
            </div>
            {student.recoverable_password && (
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-sky-200 text-xs font-bold text-[#0F3D6E]"
              >
                {showPass ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> লুকান
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> দেখুন
                  </>
                )}
              </button>
            )}
          </div>

          <form onSubmit={handleResetPassword} className="flex gap-2">
            <input
              required
              minLength={6}
              placeholder="নতুন পাসওয়ার্ড লিখুন (কমপক্ষে ৬ অক্ষর)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={resettingPass}
              className="px-4 py-2 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-xs shrink-0"
            >
              {resettingPass ? "..." : "রিসেট করুন"}
            </button>
          </form>
        </div>
      </div>

      {/* Enrolled Courses & Requests */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#38B6FF]" />
            এনরোল্ড কোর্স ও রেজিস্ট্রেশন রিকোয়েস্ট
          </h2>
          <form onSubmit={enrollInCourse} className="flex items-center gap-2">
            <select
              value={addCourseId}
              onChange={(e) => setAddCourseId(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#38B6FF] text-white font-bold text-xs"
            >
              <UserPlus className="h-3.5 w-3.5" />
              যোগ করুন
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {enrolledCourses.length === 0 ? (
            <p className="text-xs text-slate-500">কোনো সক্রিয় কোর্স নেই।</p>
          ) : (
            enrolledCourses.map((en) => (
              <span
                key={en.course_id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {en.title}
                <button
                  type="button"
                  onClick={() => revokeCourse(en.course_id)}
                  className="text-red-600 hover:underline ml-1"
                >
                  বাতিল
                </button>
              </span>
            ))
          )}
        </div>

        {requests.length > 0 && (
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <p className="text-xs font-bold text-slate-500">রিকোয়েস্ট হিস্ট্রি:</p>
            <div className="flex flex-wrap gap-2">
              {requests.map((r) => (
                <span
                  key={r.id}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <strong>{r.request_code}</strong> · {r.course_title} ({r.status})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Exam Attempts & Results */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
        <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
          <Award className="h-4 w-4 text-[#38B6FF]" />
          অংশগ্রহণকৃত এক্সাম ও রেজাল্ট ({attempts.length})
        </h2>
        {attempts.length === 0 ? (
          <p className="text-xs text-slate-500">
            এই শিক্ষার্থী এখনো কোনো এক্সাম দেয়নি।
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-sky-50 text-[#0F3D6E] font-bold">
                <tr>
                  <th className="px-3 py-2.5">এক্সামের নাম</th>
                  <th className="px-3 py-2.5">ধরণ</th>
                  <th className="px-3 py-2.5 text-center">সঠিক / ভুল / স্কিপ</th>
                  <th className="px-3 py-2.5 text-right">নম্বর</th>
                  <th className="px-3 py-2.5 text-right">সমাধান</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="px-3 py-2.5 font-semibold text-slate-800">
                      {a.exam_title}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          a.is_official_live
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-sky-100 text-[#0284C7]"
                        }`}
                      >
                        {a.is_official_live ? "লাইভ" : "প্র্যাকটিস"}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="text-emerald-600 font-bold">
                        {a.correct_count}
                      </span>{" "}
                      /{" "}
                      <span className="text-red-600 font-bold">
                        {a.wrong_count}
                      </span>{" "}
                      / {a.skipped_count}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-[#0284C7]">
                      {a.final_score}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        href={`/exam/${a.exam_id}?attemptId=${a.id}&view=result`}
                        className="text-xs font-bold text-[#0284C7] hover:underline"
                      >
                        দেখুন →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Watched Classes & Daily Study Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
            <PlayCircle className="h-4 w-4 text-[#38B6FF]" />
            দেখা সম্পন্ন ক্লাসসমূহ ({watchedClasses.length})
          </h2>
          {watchedClasses.length === 0 ? (
            <p className="text-xs text-slate-500">
              এখনো কোনো ক্লাসে &quot;দেখা হয়েছে&quot; মার্ক করেনি।
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {watchedClasses.map((w) => (
                <li
                  key={w.class_id}
                  className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2"
                >
                  <span className="font-semibold text-slate-800">{w.title}</span>
                  <span className="text-slate-400 shrink-0">
                    {new Date(w.watched_at).toLocaleDateString("bn-BD")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-3">
          <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-[#38B6FF]" />
            ডেইলি স্টাডি সাবমিশন ({studyLogs.length})
          </h2>
          {studyLogs.length === 0 ? (
            <p className="text-xs text-slate-500">
              কোনো ডেইলি স্টাডি লগ নেই।
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {studyLogs.map((l) => (
                <div
                  key={l.id}
                  className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0284C7]">
                      {l.subject_name || l.course_title} · {l.topic_name}
                    </span>
                    <span className="text-slate-400">
                      {new Date(l.study_date).toLocaleDateString("bn-BD")}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    {l.summary_paragraph}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
