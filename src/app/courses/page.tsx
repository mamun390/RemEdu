import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublishedCourses } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string }>;
}) {
  const { unit } = await searchParams;
  const { courses, units } = await getPublishedCourses(unit);

  return (
    <PublicShell>
      <section className="remedu-hero-gradient text-white py-10 px-4">
        <div className="max-w-6xl mx-auto space-y-2">
          <span className="text-xs font-bold text-sky-200 uppercase tracking-wider">
            হোম / কোর্সসমূহ
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold">সকল কোর্সসমূহ</h1>
          <p className="text-sky-100 text-sm sm:text-base max-w-xl">
            ইউনিট অনুযায়ী তোমার পছন্দের কোর্স বেছে নাও — প্রতিটা কোর্সে থাকছে
            গোছানো ক্লাস, নোট এবং লাইভ MCQ মডেল টেস্ট।
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {/* Unit Filter Pills */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/courses"
            className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
              !unit
                ? "bg-[#38B6FF] text-white border-[#38B6FF]"
                : "bg-white text-[#0F3D6E] border-sky-200 hover:bg-sky-50"
            }`}
          >
            সবগুলো
          </Link>
          {units.map((u) => (
            <Link
              key={u.id}
              href={`/courses?unit=${u.slug}`}
              className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${
                unit === u.slug
                  ? "bg-[#38B6FF] text-white border-[#38B6FF]"
                  : "bg-white text-[#0F3D6E] border-sky-200 hover:bg-sky-50"
              }`}
            >
              {u.university ? `${u.university.short_code} · ` : ""}
              {u.name}
            </Link>
          ))}
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-10 text-center text-slate-600">
            এই ক্যাটাগরিতে এখনো কোনো কোর্স প্রকাশ করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group rounded-3xl border border-sky-100 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-[#38B6FF] transition-all flex flex-col"
              >
                {course.cover_image_url ? (
                  <div className="relative aspect-[1280/686] w-full overflow-hidden bg-slate-100">
                    <img
                      src={course.cover_image_url}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#0F3D6E]/85 text-white text-[11px] font-bold shadow-xs">
                        {course.unit?.name || "Admission"}
                      </span>
                      {course.is_free && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-bold shadow-xs">
                          ফ্রি
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="h-44 bg-gradient-to-br from-[#38B6FF] via-[#0284C7] to-[#0F3D6E] p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                        {course.unit?.name || "Admission"}
                      </span>
                      {course.is_free && (
                        <span className="px-3 py-1 rounded-full bg-emerald-400 text-slate-950 text-xs font-bold">
                          ফ্রি
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-white line-clamp-2">
                      {course.title}
                    </h2>
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    {course.cover_image_url && (
                      <h2 className="text-lg font-bold text-[#0F3D6E] line-clamp-2 group-hover:text-[#0284C7] transition-colors">
                        {course.title}
                      </h2>
                    )}
                    <p className="text-sm text-slate-600 line-clamp-3">
                      {course.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    {course.is_free ? (
                      <span className="text-lg font-bold text-emerald-600">
                        ফ্রি (৳০)
                      </span>
                    ) : (
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-[#0F3D6E]">
                          ৳{course.fee_bdt}
                        </span>
                        {course.original_fee_bdt && (
                          <span className="text-xs text-red-500 line-through">
                            ৳{course.original_fee_bdt}
                          </span>
                        )}
                      </div>
                    )}
                    <span className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-sky-50 group-hover:bg-[#38B6FF] text-[#0F3D6E] group-hover:text-white font-bold text-xs transition-colors">
                      কোর্স দেখুন
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
