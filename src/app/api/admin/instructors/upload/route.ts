import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "অনুগ্রহ করে একটি ছবি নির্বাচন করুন।" },
      { status: 400 }
    );
  }

  const ext = (file.name.split(".").pop() || "png").toLowerCase();
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif"].includes(ext) ? ext : "png";
  const fileName = `${Date.now()}-${randomUUID().slice(0, 8)}.${safeExt}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.storage
    .from("instructor-photos")
    .upload(fileName, buffer, {
      contentType: file.type || "image/png",
      upsert: true,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: pub } = supabase.storage
    .from("instructor-photos")
    .getPublicUrl(fileName);

  return NextResponse.json({ url: pub.publicUrl });
}
