import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import {
  DEFAULT_TELEGRAM_URL,
  DEFAULT_WHATSAPP_BACKUP,
  DEFAULT_WHATSAPP_PRIMARY,
} from "@/lib/whatsapp";

export interface PublicSiteSettings {
  site_name: string;
  tagline: string;
  logo_url: string | null;
  whatsapp_primary: string;
  whatsapp_backup: string;
  telegram_url: string;
  facebook_url: string;
  youtube_url: string;
  enforce_single_device: boolean;
}

export const FALLBACK_SITE_SETTINGS: PublicSiteSettings = {
  site_name: "RemEdu",
  tagline: "RemEdu - Dreamers of JU",
  logo_url: null,
  whatsapp_primary: DEFAULT_WHATSAPP_PRIMARY,
  whatsapp_backup: DEFAULT_WHATSAPP_BACKUP,
  telegram_url: DEFAULT_TELEGRAM_URL,
  facebook_url: "https://www.facebook.com/share/1EUxB53yyR/",
  youtube_url: "https://youtube.com/@remeduyt?si=xq6rMrSAEpgliSPu",
  enforce_single_device: false,
};

export async function getSiteSettings(): Promise<PublicSiteSettings> {
  if (!isSupabaseConfigured()) return FALLBACK_SITE_SETTINGS;
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    return data ?? FALLBACK_SITE_SETTINGS;
  } catch {
    return FALLBACK_SITE_SETTINGS;
  }
}

export async function getActiveNotices() {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("notices")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getPublishedCourses(unitSlug?: string) {
  if (!isSupabaseConfigured()) return { courses: [], units: [] };
  try {
    const supabase = getSupabaseAdmin();
    const [{ data: units }, { data: universities }, { data: courses }] =
      await Promise.all([
        supabase
          .from("admission_units")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("universities")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("courses")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: false }),
      ]);

    const univMap = new Map((universities ?? []).map((u) => [u.id, u]));
    const unitMap = new Map(
      (units ?? []).map((u) => [
        u.id,
        { ...u, university: univMap.get(u.university_id) ?? null },
      ])
    );

    const enriched = (courses ?? [])
      .map((c) => ({
        ...c,
        unit: unitMap.get(c.unit_id) ?? null,
      }))
      .filter((c) => !unitSlug || c.unit?.slug === unitSlug);

    return {
      courses: enriched,
      units: Array.from(unitMap.values()),
    };
  } catch {
    return { courses: [], units: [] };
  }
}
