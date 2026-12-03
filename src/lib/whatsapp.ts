export const DEFAULT_WHATSAPP_PRIMARY = "8801645545446";
export const DEFAULT_WHATSAPP_BACKUP = "8801300508384";
export const DEFAULT_TELEGRAM_URL = "https://t.me/juaandd";

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("01") && digits.length === 11) {
    return `88${digits}`;
  }
  if (digits.startsWith("8801") && digits.length === 13) {
    return digits;
  }
  return digits || DEFAULT_WHATSAPP_PRIMARY;
}

export function buildCoursePurchaseWhatsappUrl(
  whatsappNumber: string,
  courseTitle: string,
  studentPhone?: string | null
): string {
  const cleanNumber = normalizeWhatsappNumber(whatsappNumber);
  const phoneNote = studentPhone ? ` আমার রেজিস্টার্ড ফোন: ${studentPhone}` : "";
  const message = `আসসালামু আলাইকুম, আমি RemEdu-এর "${courseTitle}" কোর্সটি কিনতে চাই।${phoneNote}`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildSupportWhatsappUrl(whatsappNumber: string): string {
  const cleanNumber = normalizeWhatsappNumber(whatsappNumber);
  const message = "আসসালামু আলাইকুম, RemEdu সম্পর্কে আমার একটি প্রশ্ন আছে।";
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildBatch56WhatsappUrl(whatsappNumber: string): string {
  const cleanNumber = normalizeWhatsappNumber(whatsappNumber);
  const message =
    "আসসালামু আলাইকুম, জাবি ৫৬তম আবর্তন প্রস্তুতি কোর্সে ভর্তি হতে চাই।";
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function buildRegistrationPaymentWhatsappUrl(
  whatsappNumber: string,
  courseTitle: string,
  requestCode: string,
  studentPhone: string
): string {
  const cleanNumber = normalizeWhatsappNumber(whatsappNumber);
  const message = `আসসালামু আলাইকুম, আমি RemEdu-এর "${courseTitle}" কোর্সে রেজিস্ট্রেশন রিকোয়েস্ট করেছি।\nআমার Registration ID: ${requestCode}\nফোন নম্বর: ${studentPhone}\nপেমেন্ট কনফার্ম করে অ্যাকাউন্ট অ্যাপ্রুভ করার অনুরোধ করছি।`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
