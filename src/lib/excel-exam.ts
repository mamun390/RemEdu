import ExcelJS from "exceljs";

export interface ParsedExamQuestion {
  rowNumber: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation: string | null;
  tag: string | null;
  image_url: string | null;
}

export interface ExcelParseError {
  row: number;
  reason: string;
}

export interface ExcelParseResult {
  totalRows: number;
  validQuestions: ParsedExamQuestion[];
  errors: ExcelParseError[];
}

function cellToString(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val).trim();
  if (typeof val === "object") {
    if ("richText" in val && Array.isArray(val.richText)) {
      return val.richText.map((r) => r.text ?? "").join("").trim();
    }
    if ("text" in val && typeof val.text === "string") {
      return val.text.trim();
    }
    if ("result" in val && val.result !== undefined) {
      return String(val.result).trim();
    }
  }
  return String(val).trim();
}

export function normalizeCorrectOption(raw: string): "A" | "B" | "C" | "D" | null {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return null;

  const map: Record<string, "A" | "B" | "C" | "D"> = {
    A: "A",
    "ক": "A",
    "1": "A",
    "১": "A",
    "(A)": "A",
    "(ক)": "A",
    B: "B",
    "খ": "B",
    "2": "B",
    "২": "B",
    "(B)": "B",
    "(খ)": "B",
    C: "C",
    "গ": "C",
    "3": "C",
    "৩": "C",
    "(C)": "C",
    "(গ)": "C",
    D: "D",
    "ঘ": "D",
    "4": "D",
    "৪": "D",
    "(D)": "D",
    "(ঘ)": "D",
  };

  return map[cleaned] ?? null;
}

/**
 * Parses an .xlsx buffer following RemEdu Spec (Section 5.1):
 * Row 1: Header
 * Col A: Question (req), B-E: Options A-D (req), F: Answer (A/B/C/D | ক/খ/গ/ঘ | 1-4) (req),
 * Col G: Explanation (opt), Col H: Tag (opt), extra columns safely ignored or detected if Image URL.
 */
export async function parseExamExcelBuffer(
  buffer: ArrayBuffer | Buffer
): Promise<ExcelParseResult> {
  const workbook = new ExcelJS.Workbook();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await workbook.xlsx.load(buffer as any);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    return {
      totalRows: 0,
      validQuestions: [],
      errors: [{ row: 1, reason: "Excel ফাইলে কোনো ওয়ার্কশিট পাওয়া যায়নি।" }],
    };
  }

  // Check optional header for Image URL column beyond H (col 9+)
  const headerRow = worksheet.getRow(1);
  let imageColIndex: number | null = null;
  headerRow.eachCell((cell, colNumber) => {
    if (colNumber >= 9) {
      const text = cellToString(cell.value).toLowerCase();
      if (text.includes("image") || text.includes("ছবি") || text.includes("img")) {
        imageColIndex = colNumber;
      }
    }
  });

  const validQuestions: ParsedExamQuestion[] = [];
  const errors: ExcelParseError[] = [];
  let totalRows = 0;

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Skip header row

    const qText = cellToString(row.getCell(1).value);
    const optA = cellToString(row.getCell(2).value);
    const optB = cellToString(row.getCell(3).value);
    const optC = cellToString(row.getCell(4).value);
    const optD = cellToString(row.getCell(5).value);
    const ansRaw = cellToString(row.getCell(6).value);
    const explanation = cellToString(row.getCell(7).value) || null;
    const tag = cellToString(row.getCell(8).value) || null;
    const imageUrl = imageColIndex
      ? cellToString(row.getCell(imageColIndex).value) || null
      : null;

    // Ignore completely empty trailing rows
    if (!qText && !optA && !optB && !optC && !optD && !ansRaw) {
      return;
    }

    totalRows += 1;

    const missing: string[] = [];
    if (!qText) missing.push("প্রশ্ন (A)");
    if (!optA) missing.push("অপশন ক (B)");
    if (!optB) missing.push("অপশন খ (C)");
    if (!optC) missing.push("অপশন গ (D)");
    if (!optD) missing.push("অপশন ঘ (E)");

    const normalizedAns = normalizeCorrectOption(ansRaw);
    if (!ansRaw) {
      missing.push("সঠিক উত্তর (F)");
    } else if (!normalizedAns) {
      errors.push({
        row: rowNumber,
        reason: `সঠিক উত্তর "${ansRaw}" গ্রহণযোগ্য নয় (A/B/C/D, ক/খ/গ/ঘ অথবা 1-4 দিন)`,
      });
      return;
    }

    if (missing.length > 0) {
      errors.push({
        row: rowNumber,
        reason: `অসম্পূর্ণ তথ্য: ${missing.join(", ")} ফাঁকা রয়েছে`,
      });
      return;
    }

    validQuestions.push({
      rowNumber,
      question_text: qText,
      option_a: optA,
      option_b: optB,
      option_c: optC,
      option_d: optD,
      correct_option: normalizedAns!,
      explanation,
      tag,
      image_url: imageUrl,
    });
  });

  return { totalRows, validQuestions, errors };
}

export async function generateSampleTemplateBuffer(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Questions");

  sheet.addRow([
    "প্রশ্ন",
    "অপশন ক (A)",
    "অপশন খ (B)",
    "অপশন গ (C)",
    "অপশন ঘ (D)",
    "সঠিক উত্তর",
    "ব্যাখ্যা",
    "গুরুত্ব / ট্যাগ",
  ]);

  sheet.getRow(1).font = { bold: true };

  sheet.addRow([
    'কোষের কোন অঙ্গাণুকে "পাওয়ার হাউস" বলা হয়?',
    "রাইবোজোম",
    "মাইটোকন্ড্রিয়া",
    "গলগি বডি",
    "লাইসোজোম",
    "খ",
    "মাইটোকন্ড্রিয়াতে শ্বসনের মাধ্যমে ATP উৎপন্ন হয়।",
    "★ JU D ইউনিট",
  ]);

  sheet.addRow([
    "পানির অণুতে অক্সিজেনের সংকরায়ণ কোনটি?",
    "sp",
    "sp2",
    "sp3",
    "sp3d",
    "C",
    "পানির অণুতে অক্সিজেন sp3 সংকরিত।",
    "★ বিগত সাল",
  ]);

  sheet.columns.forEach((col) => {
    col.width = 24;
  });

  const arrayBuf = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuf);
}

export interface MeritExportRow {
  rank: number;
  name: string;
  phone: string;
  college: string | null;
  score: number;
  correct: number;
  wrong: number;
  skipped: number;
  submittedAt: string | null;
}

export async function generateMeritExportBuffer(
  examTitle: string,
  rows: MeritExportRow[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Merit List");

  sheet.addRow([`RemEdu Merit List — ${examTitle}`]);
  sheet.addRow([
    "মেরিট র‍্যাংক",
    "শিক্ষার্থীর নাম",
    "ফোন নম্বর",
    "কলেজ",
    "প্রাপ্ত নম্বর",
    "সঠিক",
    "ভুল",
    "স্কিপ",
    "সাবমিটের সময়",
  ]);
  sheet.getRow(2).font = { bold: true };

  for (const r of rows) {
    sheet.addRow([
      r.rank,
      r.name,
      r.phone,
      r.college || "-",
      r.score,
      r.correct,
      r.wrong,
      r.skipped,
      r.submittedAt ? new Date(r.submittedAt).toLocaleString("en-GB") : "-",
    ]);
  }

  sheet.columns.forEach((col) => {
    col.width = 20;
  });

  const arrayBuf = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuf);
}
