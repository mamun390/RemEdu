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

export async function PATCH(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিনের জন্য।" }, { status: 403 });
  }

  const body = await req.json();
  const supabase = getSupabaseAdmin();

  if (body.kind === "university" && body.id) {
    const updateData: { name?: string; short_code?: string; sort_order?: number } = {};
    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.short_code !== undefined) updateData.short_code = String(body.short_code).trim().toUpperCase();
    if (body.sort_order !== undefined) updateData.sort_order = Number(body.sort_order);

    const { data, error } = await supabase
      .from("universities")
      .update(updateData)
      .eq("id", Number(body.id))
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ university: data });
  }

  if (body.kind === "unit" && body.id) {
    const updateData: {
      name?: string;
      university_id?: number;
      is_active?: boolean;
      sort_order?: number;
    } = {};
    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.university_id !== undefined) updateData.university_id = Number(body.university_id);
    if (body.is_active !== undefined) updateData.is_active = Boolean(body.is_active);
    if (body.sort_order !== undefined) updateData.sort_order = Number(body.sort_order);

    const { data, error } = await supabase
      .from("admission_units")
      .update(updateData)
      .eq("id", Number(body.id))
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ unit: data });
  }

  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "শুধুমাত্র অ্যাডমিনের জন্য।" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");
  const id = Number(searchParams.get("id"));
  if (!id || !["university", "unit"].includes(kind || "")) {
    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (kind === "university") {
    const { count } = await supabase
      .from("admission_units")
      .select("id", { count: "exact", head: true })
      .eq("university_id", id);
    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: "এই বিশ্ববিদ্যালয়ের অধীনে ইউনিট রয়েছে। আগে ইউনিটগুলো সরিয়ে নিন।" },
        { status: 400 }
      );
    }
    const { error } = await supabase.from("universities").delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const { count } = await supabase
    .from("courses")
    .select("id", { count: "exact", head: true })
    .eq("unit_id", id);
  if ((count ?? 0) > 0) {
    return NextResponse.json(
      { error: "এই ইউনিটের অধীনে কোর্স রয়েছে। আগে কোর্সগুলোর ইউনিট পরিবর্তন বা ডিলিট করুন।" },
      { status: 400 }
    );
  }
  const { error } = await supabase.from("admission_units").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
