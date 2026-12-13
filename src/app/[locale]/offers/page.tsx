import type { Metadata } from "next";
import { OffersView } from "@/components/pages/OffersView";
import { isLocale, DEFAULT_LOCALE } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta("/offers", isLocale(locale) ? locale : DEFAULT_LOCALE);
}

export default function OffersPage() {
  return <OffersView />;
}
