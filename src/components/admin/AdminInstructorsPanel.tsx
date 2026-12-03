"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Trash2, Upload, UserPlus } from "lucide-react";
import { toast } from "sonner";

interface InstructorItem {
  id: string;
  name: string;
  role_badge: string;
  department: string;
  university: string;
  photo_url: string | null;
  profile_url: string | null;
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

  const [editing, setEditing] = useState<InstructorItem | null>(null);
  const [uploading, setUploading] = useState(false);

  const uploadPhotoFile = async (
    file: File,
    onSuccess: (url: string) => void
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/instructors/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "ছবি আপলোড হয়নি।");
      } else {
        onSuccess(data.url);
        toast.success("ছবি আপলোড হয়েছে!");
      }
    } finally {
      setUploading(false);
    }
  };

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

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch("/api/admin/instructors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      toast.success("ইনস্ট্রাক্টরের তথ্য আপডেট হয়েছে!");
      setEditing(null);
      router.refresh();
    } else {
      toast.error("আপডেট করা যায়নি।");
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
    <div className="rounded-3xl bg-white border border-sky-100 p-5 sm:p-6 space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#0F3D6E] inline-flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#38B6FF]" />
          কোর্স ইনস্ট্রাক্টর ও ছবি ম্যানেজার
        </h2>
        <p className="text-xs text-slate-500">
          নিচে যেকোনো ইনস্ট্রাক্টরের পাশে &quot;ছবি / এডিট&quot; বাটনে ক্লিক করে সরাসরি ছবি আপলোড করুন।
        </p>
      </div>

      {/* Existing Instructors Quick Edit Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {instructors.map((inst) => (
          <div
            key={inst.id}
            className="rounded-2xl border border-sky-100 bg-sky-50/40 p-3.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              {inst.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={inst.photo_url}
                  alt={inst.name}
                  className="h-12 w-12 rounded-full object-cover border border-sky-200 shrink-0"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-[#0F3D6E] text-white font-bold flex items-center justify-center shrink-0">
                  {inst.name.slice(0, 1)}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#0F3D6E] truncate">
                  {inst.name}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {inst.department || inst.role_badge}
                </p>
                <p className="text-[10px] font-bold text-[#0284C7]">
                  {inst.photo_url ? "ছবি যুক্ত ✓" : "ছবি নেই"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditing(inst)}
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-sky-200 hover:bg-sky-100 text-xs font-bold text-[#0F3D6E]"
            >
              <Edit3 className="h-3.5 w-3.5 text-[#0284C7]" />
              ছবি / এডিট
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <form
          onSubmit={createInstructor}
          className="rounded-2xl bg-sky-50/60 border border-sky-100 p-4 space-y-2.5"
        >
          <h3 className="font-bold text-xs text-[#0F3D6E]">
            নতুন ইনস্ট্রাক্টর যোগ করুন
          </h3>
          <input
            required
            placeholder="নাম"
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
            placeholder="ডিপার্টমেন্ট ও মেরিট"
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
          <div className="flex gap-2">
            <input
              placeholder="ছবির URL অথবা আপলোড করুন"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-bold text-[#0F3D6E] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "..." : "আপলোড"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadPhotoFile(f, (url) => setPhotoUrl(url));
                }}
              />
            </label>
          </div>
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

      {/* Edit Instructor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveEdit}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="font-bold text-lg text-[#0F3D6E]">
              ইনস্ট্রাক্টর আপডেট করুন
            </h3>

            <div className="flex items-center gap-3">
              {editing.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={editing.photo_url}
                  alt={editing.name}
                  className="h-14 w-14 rounded-full object-cover border border-sky-200"
                />
              ) : (
                <div className="h-14 w-14 rounded-full bg-sky-100 text-[#0F3D6E] font-bold flex items-center justify-center">
                  {editing.name.slice(0, 1)}
                </div>
              )}
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-bold text-[#0F3D6E] cursor-pointer hover:bg-sky-100">
                <Upload className="h-4 w-4 text-[#0284C7]" />
                {uploading ? "আপলোড হচ্ছে..." : "ফোন/পিসি থেকে ছবি আপলোড"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadPhotoFile(f, (url) =>
                        setEditing((prev) =>
                          prev ? { ...prev, photo_url: url } : null
                        )
                      );
                    }
                  }}
                />
              </label>
            </div>

            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="নাম"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={editing.role_badge}
              onChange={(e) =>
                setEditing({ ...editing, role_badge: e.target.value })
              }
              placeholder="পদবি"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={editing.department}
              onChange={(e) =>
                setEditing({ ...editing, department: e.target.value })
              }
              placeholder="ডিপার্টমেন্ট ও মেরিট"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={editing.photo_url || ""}
              onChange={(e) =>
                setEditing({ ...editing, photo_url: e.target.value || null })
              }
              placeholder="অথবা সরাসরি ছবির URL পেস্ট করুন"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              value={editing.profile_url || ""}
              onChange={(e) =>
                setEditing({ ...editing, profile_url: e.target.value || null })
              }
              placeholder="Facebook প্রোফাইল লিঙ্ক"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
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
