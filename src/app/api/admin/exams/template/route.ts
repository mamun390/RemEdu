import { NextResponse } from "next/server";
import { generateSampleTemplateBuffer } from "@/lib/excel-exam";

export async function GET() {
  const buf = await generateSampleTemplateBuffer();
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="remedu-exam-template.xlsx"',
    },
  });
}
