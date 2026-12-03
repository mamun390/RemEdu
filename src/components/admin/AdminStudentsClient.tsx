"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Search,
  UserPlus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

interface StudentRow {
  id: string;
  name: string;
  phone: string;
  college_name: string | null;
  hsc_year: string | null;
  role: string;
  is_blocked: boolean;
  is_approved: boolean;
  recoverable_password: string | null;
}

interface EnrollmentRow {
  user_id: string;
  course_id: string;
  status: string;
}

export interface PendingRegistrationRow {
  id: string;
  request_code: string;
  user_id: string;
  course_id: string;
  status: string;
  created_at: string;
  student_name: string;
  student_phone: string;
  student_college: string | null;
  course_title: string;
  course_fee: number;
  course_is_free: boolean;
}

interface Props {
  students: StudentRow[];
  courses: { id: string; title: string }[];
  enrollments: EnrollmentRow[];
  registrationRequests: PendingRegistrationRow[];
}

export function AdminStudentsClient({
  students,
  courses,
  enrollments,
  registrationRequests,
}: Props) {
  const router = useRouter();
  const [reqCourseFilter, setReqCourseFilter] = useState<string>("ALL");
  const [reqSearch, setReqSearch] = useState("");
  const [reqStatusFilter, setReqStatusFilter] = useState<string>("PENDING");

  const [query, setQuery] = useState("");
  const [studentCourseFilter, setStudentCourseFilter] = useState<string>("ALL");

  const [enrollPhone, setEnrollPhone] = useState("");
  const [enrollCourseId, setEnrollCourseId] = useState(courses[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  const courseMap = new Map(courses.map((c) => [c.id, c.title]));

  const filteredRequests = registrationRequests.filter((r) => {
    const matchCourse =
      reqCourseFilter === "ALL" || r.course_id === reqCourseFilter;
    const matchStatus =
      reqStatusFilter === "ALL" || r.status === reqStatusFilter;
    const q = reqSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      r.request_code.toLowerCase().includes(q) ||
      r.student_phone.includes(q) ||
      r.student_name.toLowerCase().includes(q);
    return matchCourse && matchStatus && matchSearch;
  });

  const pendingCount = registrationRequests.filter(
    (r) => r.status === "PENDING"
  ).length;

  const filtered = students.filter((s) => {
    const matchText =
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.phone.includes(query);
    if (!matchText) return false;
    if (studentCourseFilter === "ALL") return true;
    return enrollments.some(
      (e) =>
        e.user_id === s.id &&
        e.course_id === studentCourseFilter &&
        e.status === "ACTIVE"
    );
  });

  const approveRequest = async (reqRow: PendingRegistrationRow) => {
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approveRequest", requestId: reqRow.id }),
    });
    if (res.ok) {
      toast.success(
        `${reqRow.request_code} (${reqRow.student_name}) অ্যাপ্রুভ ও এনরোল করা হয়েছে!`
      );
      router.refresh();
    } else {
      toast.error("অ্যাপ্রুভ করা যায়নি।");
    }
  };

  const rejectRequest = async (reqRow: PendingRegistrationRow) => {
    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rejectRequest", requestId: reqRow.id }),
    });
    if (res.ok) {
      toast.info(`${reqRow.request_code} বাতিল করা হয়েছে।`);
      router.refresh();
    }
  };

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

  return (
    <div className="space-y-6">
      {/* Course-Wise Pending Registration Requests */}
      <div className="rounded-3xl bg-white border-2 border-sky-200 p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F3D6E] inline-flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              কোর্সভিত্তিক রেজিস্ট্রেশন রিকোয়েস্ট ও পেমেন্ট অ্যাপ্রুভাল
            </h2>
            <p className="text-xs text-slate-600">
              WhatsApp-এ স্টুডেন্টের পাঠানো ID নম্বর (যেমন REM-123456) মিলিয়ে অ্যাপ্রুভ করুন।
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
            পেন্ডিং: {pendingCount}টি
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              placeholder="ID (REM-...), ফোন বা নাম..."
              value={reqSearch}
              onChange={(e) => setReqSearch(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <select
            value={reqCourseFilter}
            onChange={(e) => setReqCourseFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          >
            <option value="ALL">সব কোর্স</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            value={reqStatusFilter}
            onChange={(e) => setReqStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          >
            <option value="PENDING">পেন্ডিং (Pending)</option>
            <option value="APPROVED">অ্যাপ্রুভড (Approved)</option>
            <option value="REJECTED">বাতিল (Rejected)</option>
            <option value="ALL">সব স্ট্যাটাস</option>
          </select>
        </div>

        {filteredRequests.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs sm:text-sm text-slate-500">
            এই ফিল্টারে কোনো রেজিস্ট্রেশন রিকোয়েস্ট নেই।
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredRequests.map((reqRow) => (
              <div
                key={reqRow.id}
                className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0F3D6E] text-white font-extrabold text-xs tracking-wide">
                      {reqRow.request_code}
                    </span>
                    <span className="font-bold text-sm text-slate-900">
                      {reqRow.student_name}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      ({reqRow.student_phone})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        reqRow.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-700"
                          : reqRow.status === "REJECTED"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {reqRow.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#0284C7] font-bold">
                    কোর্স: {reqRow.course_title} (
                    {reqRow.course_is_free ? "ফ্রি" : `৳${reqRow.course_fee}`})
                  </p>
                </div>

                {reqRow.status === "PENDING" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => approveRequest(reqRow)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      অ্যাপ্রুভ ও এনরোল
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectRequest(reqRow)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs"
                    >
                      <XCircle className="h-4 w-4" />
                      বাতিল
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Phone-Based Enrollment */}
      <form
        onSubmit={handleManualEnroll}
        className="rounded-2xl bg-sky-50 border border-sky-200 p-5 space-y-3"
      >
        <h2 className="font-bold text-[#0F3D6E] inline-flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#0284C7]" />
          ফোন নম্বর দিয়ে সরাসরি কোর্স এনরোল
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

      {/* Compact Single-Line Student List */}
      <div className="rounded-2xl bg-white border border-sky-100 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <select
            value={studentCourseFilter}
            onChange={(e) => setStudentCourseFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          >
            <option value="ALL">সব স্টুডেন্ট / কোর্স ({students.length})</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                এনরোল্ড: {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm text-left">
            <thead className="bg-sky-50 text-[#0F3D6E] font-bold text-xs">
              <tr>
                <th className="px-4 py-2.5">নাম</th>
                <th className="px-4 py-2.5">কোর্স</th>
                <th className="px-4 py-2.5 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const activeCourseTitles = enrollments
                  .filter((e) => e.user_id === s.id && e.status === "ACTIVE")
                  .map((e) => courseMap.get(e.course_id))
                  .filter(Boolean);

                return (
                  <tr
                    key={s.id}
                    className="hover:bg-sky-50/40 transition-colors"
                  >
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#0F3D6E]">
                          {s.name}
                        </span>
                        {s.role !== "STUDENT" && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-[#0284C7] text-[10px] font-bold">
                            {s.role}
                          </span>
                        )}
                        {!s.is_approved && s.role === "STUDENT" && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                            পেন্ডিং
                          </span>
                        )}
                        {s.is_blocked && (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                            ব্লকড
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-2.5">
                      {activeCourseTitles.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {activeCourseTitles.map((title, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                            >
                              {title}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          কোনো কোর্সে এনরোল নেই
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/students/${s.id}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#38B6FF] hover:bg-[#0284C7] text-white font-bold text-xs transition-colors"
                      >
                        Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
