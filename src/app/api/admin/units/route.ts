import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিনের জন্য।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  if (body.kind === "university") {
    const { data, error } = await supabase
      .from("universities")
      .insert({
        name: String(body.name || "").trim(),
        short_code: String(body.short_code || "").trim().toUpperCase(),
        sort_order: Number(body.sort_order || 1),
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ university: data });
  }

  if (body.kind === "unit") {
    const rawName = String(body.name || "").trim();
    const rawSlug =
      String(body.slug || "").trim().toLowerCase() ||
      rawName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString().slice(-4);

    const { data, error } = await supabase
      .from("admission_units")
      .insert({
        university_id: Number(body.university_id),
        name: rawName,
        slug: rawSlug,
        is_active: true,
        sort_order: Number(body.sort_order || 1),
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ unit: data });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}
