import { getCurrentUser } from "@/lib/auth";
import { getActiveNotices, getSiteSettings } from "@/lib/data";
import { FloatingWhatsapp } from "@/components/layout/FloatingWhatsapp";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [{ user }, settings, notices] = await Promise.all([
    getCurrentUser(),
    getSiteSettings(),
    getActiveNotices(),
  ]);

  const bannerNotice = notices.find((n) => n.is_banner) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader user={user} settings={settings} activeNotice={bannerNotice} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <MobileBottomNav isLoggedIn={Boolean(user)} />
      <FloatingWhatsapp whatsappPrimary={settings.whatsapp_primary} />
    </div>
  );
}
