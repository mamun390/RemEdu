import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://remedu.vercel.app"
  ),
  title: {
    default: "RemEdu — Dreamers of JU | অনলাইন ভর্তি প্রস্তুতি প্ল্যাটফর্ম",
    template: "%s | RemEdu",
  },
  description:
    "জাহাঙ্গীরনগর বিশ্ববিদ্যালয় (JU) D ইউনিট ও বিশ্ববিদ্যালয় ভর্তি প্রস্তুতির সহজ ও আধুনিক প্ল্যাটফর্ম — ক্লাস, নোট ও লাইভ MCQ এক্সাম।",
  openGraph: {
    title: "RemEdu — Dreamers of JU",
    description:
      "ক্লাস, নোট এবং লাইভ ও প্র্যাকটিস MCQ এক্সামের মাধ্যমে স্মার্ট ভর্তি প্রস্তুতি।",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "/logo.png", width: 479, height: 328, alt: "RemEdu Logo" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={hindSiliguri.variable}>
      <body className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-[#38B6FF]/20">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
