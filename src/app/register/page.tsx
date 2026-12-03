import { RegisterFormClient } from "@/components/auth/RegisterFormClient";
import { getPublishedCourses, getSiteSettings } from "@/lib/data";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const { course } = await searchParams;
  const [{ courses }, settings] = await Promise.all([
    getPublishedCourses(),
    getSiteSettings(),
  ]);

  const waNum = normalizeWhatsappNumber(settings.whatsapp_primary);
  const whatsappDisplay = `0${waNum.replace(/^880/, "")}`;

  return (
    <RegisterFormClient
      courses={courses.map((c) => ({
        id: c.id,
        title: c.title,
        fee_bdt: c.fee_bdt,
        is_free: c.is_free,
      }))}
      preselectedCourseId={course}
      whatsappDisplay={whatsappDisplay}
    />
  );
}
