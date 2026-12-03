"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";

interface InstructorItem {
  id: string;
  name: string;
  role_badge: string;
  department: string;
  university: string;
  photo_url: string | null;
}

interface CourseItem {
  id: string;
  title: string;
}

interface CourseInstLink {
  course_id: string;
  instructor_id: string;
}

export function AdminInstructorsPanel({
  instructors,
  courses,
  links,
}: {
  instructors: InstructorItem[];
  courses: CourseItem[];
  links: CourseInstLink[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roleBadge, setRoleBadge] = useState("Biology Instructor");
  const [department, setDepartment] = useState("");
  const [university, setUniversity] = useState("Jahangirnagar University");
  const [photoUrl, setPhotoUrl] = useState("");
  const [profileUrl, setProfileUrl] = useState("");
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");

  const [assignCourseId, setAssignCourseId] = useState(courses[0]?.id ?? "");
  const [assignInstId, setAssignInstId] = useState(instructors[0]?.id ?? "");

  const createInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        role_badge: roleBadge,
        department,
        university,
        photo_url: photoUrl || null,
        profile_url: profileUrl || null,
        course_id: courseId || null,
      }),
    });
    if (res.ok) {
      toast.success("ইনস্ট্রাক্টর যুক্ত হয়েছে!");
      setName("");
      setDepartment("");
      setPhotoUrl("");
      setProfileUrl("");
      router.refresh();
    } else {
      toast.error("যুক্ত করা যায়নি।");
    }
  };

  const assignInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignCourseId || !assignInstId) return;
    const res = await fetch("/api/admin/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "assign",
        course_id: assignCourseId,
        instructor_id: assignInstId,
      }),
    });
    if (res.ok) {
      toast.success("কোর্সে ইনস্ট্রাক্টর যুক্ত হয়েছে!");
      router.refresh();
    }
  };

  const unassign = async (cId: string, iId: string) => {
    await fetch(
      `/api/admin/instructors?courseId=${cId}&instructorId=${iId}`,
      { method: "DELETE" }
    );
    toast.success("সরানো হয়েছে");
    router.refresh();
  };

  const courseMap = new Map(courses.map((c) => [c.id, c.title]));
  const instMap = new Map(instructors.map((i) => [i.id, i]));

  return (
    <div className="rounded-3xl bg-white border border-sky-100 p-5 sm:p-6 space-y-5">
      <h2 className="text-lg font-bold text-[#0F3D6E] inline-flex items-center gap-2">
        <UserPlus className="h-5 w-5 text-[#38B6FF]" />
        কোর্স ইনস্ট্রাক্টর ম্যানেজার
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <form
          onSubmit={createInstructor}
          className="rounded-2xl bg-sky-50/60 border border-sky-100 p-4 space-y-2.5"
        >
          <h3 className="font-bold text-xs text-[#0F3D6E]">
            নতুন ইনস্ট্রাক্টর যোগ করুন
          </h3>
          <input
            required
            placeholder="নাম (যেমন: Meherunnesa Rinkey)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <input
            required
            placeholder="পদবি (যেমন: Physics & Math Instructor)"
            value={roleBadge}
            onChange={(e) => setRoleBadge(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <input
            placeholder="ডিপার্টমেন্ট ও মেরিট (যেমন: Dept. of CSE (Merit 09))"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <input
            placeholder="বিশ্ববিদ্যালয়"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
          <input
            placeholder="ছবির URL (ঐচ্ছিক)"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          />
          <input
            placeholder="Facebook / প্রোফাইল লিঙ্ক (ঐচ্ছিক)"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          />
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
          >
            <option value="">সরাসরি কোর্সে যুক্ত (ঐচ্ছিক)</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#38B6FF] text-white font-bold text-xs"
          >
            ইনস্ট্রাক্টর সেভ করুন
          </button>
        </form>

        <div className="space-y-4">
          <form
            onSubmit={assignInstructor}
            className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5"
          >
            <h3 className="font-bold text-xs text-[#0F3D6E]">
              বিদ্যমান ইনস্ট্রাক্টরকে কোর্সে যুক্ত করুন
            </h3>
            <select
              value={assignInstId}
              onChange={(e) => setAssignInstId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              {instructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.role_badge})
                </option>
              ))}
            </select>
            <select
              value={assignCourseId}
              onChange={(e) => setAssignCourseId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-[#0F3D6E] text-white font-bold text-xs"
            >
              কোর্সে অ্যাসাইন করুন
            </button>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {links.map((l) => {
              const inst = instMap.get(l.instructor_id);
              if (!inst) return null;
              return (
                <div
                  key={`${l.course_id}-${l.instructor_id}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-[#0F3D6E]">{inst.name}</span>{" "}
                    <span className="text-slate-500">
                      → {courseMap.get(l.course_id) || "Course"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => unassign(l.course_id, l.instructor_id)}
                    className="text-red-600 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
