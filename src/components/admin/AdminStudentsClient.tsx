"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, CheckCircle2, Search, UserPlus } from "lucide-react";
import { toast } from "sonner";

interface StudentRow {
  id: string;
  name: string;
  phone: string;
  college_name: string | null;
  hsc_year: string | null;
  role: string;
  is_blocked: boolean;
}

interface EnrollmentRow {
  user_id: string;
  course_id: string;
  status: string;
}

interface Props {
  students: StudentRow[];
  courses: { id: string; title: string }[];
  enrollments: EnrollmentRow[];
}

export function AdminStudentsClient({
  students,
  courses,
  enrollments,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [enrollPhone, setEnrollPhone] = useState("");
  const [enrollCourseId, setEnrollCourseId] = useState(courses[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  const courseMap = new Map(courses.map((c) => [c.id, c.title]));

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.phone.includes(query)
  );

  const handleManualEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enroll",
          phone: enrollPhone,
          courseId: enrollCourseId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "এনরোল করা যায়নি।");
      } else {
        toast.success(`${data.student.name}-কে কোর্সে এনরোল করা হয়েছে!`);
        setEnrollPhone("");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const revokeEnrollment = async (userId: string, courseId: string) => {
    await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revoke", userId, courseId }),
    });
    toast.success("এনরোলমেন্ট বাতিল করা হয়েছে");
    router.refresh();
  };

  const toggleBlock = async (s: StudentRow) => {
    await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggleBlock",
        userId: s.id,
        is_blocked: !s.is_blocked,
      }),
    });
    toast.success(s.is_blocked ? "অ্যাকাউন্ট আনব্লক হয়েছে" : "অ্যাকাউন্ট ব্লক করা হয়েছে");
    router.refresh();
  };

  const changeRole = async (userId: string, role: string) => {
    await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "setRole", userId, role }),
    });
    toast.success("রোল আপডেট হয়েছে!");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Quick Phone-Based Enrollment */}
      <form
        onSubmit={handleManualEnroll}
        className="rounded-2xl bg-sky-50 border border-sky-200 p-5 space-y-3"
      >
        <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#0284C7]" />
          ফোন নম্বর দিয়ে তাৎক্ষণিক কোর্স এনরোল (WhatsApp পেমেন্টের পর)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="স্টুডেন্টের ফোন (01XXXXXXXXX)"
            value={enrollPhone}
            onChange={(e) => setEnrollPhone(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <select
            value={enrollCourseId}
            onChange={(e) => setEnrollCourseId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-sm"
          >
            {loading ? "এনরোল হচ্ছে..." : "এনরোল করুন"}
          </button>
        </div>
      </form>

      {/* Search & Student List */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((s) => {
            const activeCourses = enrollments.filter(
              (e) => e.user_id === s.id && e.status === "ACTIVE"
            );

            return (
              <div
                key={s.id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#0F3D6E]">{s.name}</span>
                    <span className="text-xs font-semibold text-slate-500">
                      ({s.phone})
                    </span>
                    {s.is_blocked && (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold">
                        ব্লকড
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {s.college_name || "-"} {s.hsc_year ? `· HSC ${s.hsc_year}` : ""}
                  </p>
                  {activeCourses.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeCourses.map((en) => (
                        <span
                          key={en.course_id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {courseMap.get(en.course_id) || "Course"}
                          <button
                            type="button"
                            onClick={() => revokeEnrollment(s.id, en.course_id)}
                            className="text-red-600 hover:underline ml-1"
                          >
                            বাতিল
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={s.role}
                    onChange={(e) => changeRole(s.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="INSTRUCTOR">Instructor</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => toggleBlock(s)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                      s.is_blocked
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-red-50 border-red-200 text-red-700"
                    }`}
                  >
                    <Ban className="h-3.5 w-3.5" />
                    {s.is_blocked ? "আনব্লক" : "ব্লক"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
