"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildSupportWhatsappUrl } from "@/lib/whatsapp";

export function FloatingWhatsapp({ whatsappPrimary }: { whatsappPrimary: string }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/exam/")) return null;

  const isCourseDetail = pathname?.startsWith("/courses/") && pathname !== "/courses";

  return (
    <a
      href={buildSupportWhatsappUrl(whatsappPrimary)}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp Support"
      className={`fixed ${
        isCourseDetail ? "bottom-36 md:bottom-6" : "bottom-20 md:bottom-6"
      } right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-sm shadow-lg hover:scale-105 transition-transform`}
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">হেল্প / WhatsApp</span>
    </a>
  );
}
