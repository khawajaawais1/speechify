"use client";

import { ArrowRight, Clock, CreditCard, Snowflake, Store } from "lucide-react";
import { PageHero } from "../PageHero";
import { ProductCard } from "../ProductCard";
import { Reveal } from "../Reveal";
import { Btn } from "../Button";
import { useLocale, useT } from "@/lib/useLocale";
import { CHRISTMAS, byCat, effectivePrice } from "@/data/products";
import { DISHES, SITE } from "@/data/site";
import { money } from "@/lib/i18n";

/**
 * Offers / Tarjoukset: the takeaway platters, all pickup only.
 *
 * Christmas-branded while CHRISTMAS is true (src/data/products.ts); after that
 * the same page reads as plain takeaway offers. The cards are the shop's own
 * ProductCard, so the poster, the "what's inside" modal and Add work as there.
 */
export function OffersView() {
  const t = useT();
  const locale = useLocale();
  const offers = byCat("platters");
  const from = offers.length ? Math.min(...offers.map(effectivePrice)) : 0;

  const facts = [
    { icon: Store, k: t("offers.f1"), v: `${SITE.address.street}, ${SITE.address.city}` },
    { icon: CreditCard, k: t("offers.f2"), v: t("cart.payPickup") },
    { icon: Clock, k: t("offers.f3"), v: `~${SITE.order.etaMinutes} min` },
  ];

  return (
    <>
      <PageHero
        eyebrow={t("nav.offers")}
        title={t(CHRISTMAS ? "offers.titleXmas" : "offers.title")}
        sub={`${t("offers.sub")} ${t("buffet.from")} ${money(from, locale)}.`}
        image={DISHES.lambTikkaMasala}
      />

      <div className="mx-auto max-w-[88rem] px-5 sm:px-8">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-card sm:grid-cols-3">
          {facts.map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex items-start gap-3 bg-card px-5 py-4">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-crimson-500" />
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-crimson-500">{k}</p>
                <p className="mt-1 text-[0.85rem] font-medium text-ink">{v}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-[88rem] px-5 pb-24 pt-16 sm:px-8">
        <Reveal>
          {CHRISTMAS && (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(100deg,#c1272d,#3c8248)] px-3 py-1.5 text-[0.66rem] font-black uppercase tracking-wider text-white shadow-card">
              <Snowflake className="h-3.5 w-3.5" /> {t("tag.xmas")}
            </p>
          )}
          <h2 className="display-md mt-4">{t(CHRISTMAS ? "sec.xmas.title" : "sec.platters.title")}</h2>
          <p className="mt-2 max-w-2xl text-[0.9rem] text-muted">{t("sec.xmas.sub")}</p>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {offers.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>

        <Reveal className="mt-20">
          <div className="bg-crimson-grad rounded-[2rem] px-8 py-12 text-center shadow-lift">
            <h3 className="display-md !text-white">{t("offers.ctaTitle")}</h3>
            <p className="mx-auto mt-3 max-w-md text-[0.9rem] text-white/80">{t("offers.ctaSub")}</p>
            <div className="mt-7 flex justify-center">
              <Btn href={`/${locale}/shop?c=platters`}>
                {t("nav.order")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Btn>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
