import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { parseExamExcelBuffer } from "@/lib/excel-exam";

export async function POST(req: NextRequest) {
  const { user } = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return NextResponse.json({ error: "অনুমতি নেই।" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "অনুগ্রহ করে একটি .xlsx Excel ফাইল আপলোড করুন।" },
      { status: 400 }
    );
  }

  const buffer = await file.arrayBuffer();
  const parsed = await parseExamExcelBuffer(buffer);
  return NextResponse.json(parsed);
}
