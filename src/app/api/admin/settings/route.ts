import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিন।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("site_settings")
    .update({
      site_name: String(body.site_name || "RemEdu"),
      tagline: String(body.tagline || "RemEdu - Dreamers of JU"),
      logo_url: body.logo_url ? String(body.logo_url).trim() : null,
      whatsapp_primary: String(body.whatsapp_primary || "8801645545446").trim(),
      whatsapp_backup: String(body.whatsapp_backup || "8801300508384").trim(),
      telegram_url: String(body.telegram_url || "https://t.me/juaandd").trim(),
      facebook_url: String(
        body.facebook_url || "https://www.facebook.com/share/1EUxB53yyR/"
      ).trim(),
      youtube_url: String(
        body.youtube_url || "https://youtube.com/@remeduyt?si=xq6rMrSAEpgliSPu"
      ).trim(),
      enforce_single_device: Boolean(body.enforce_single_device),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ settings: data });
}
