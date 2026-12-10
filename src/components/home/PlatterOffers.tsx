"use client";

import Link from "next/link";
import { ArrowUpRight, Snowflake } from "lucide-react";
import { SectionHead } from "./SectionHead";
import { Photo } from "../Photo";
import { FestiveBackdrop } from "../FestiveBackdrop";
import { Reveal } from "../Reveal";
import { Btn } from "../Button";
import { useLocale, useT } from "@/lib/useLocale";
import { CHRISTMAS, byCat, effectivePrice } from "@/data/products";
import { money } from "@/lib/i18n";

/**
 * The platter offers: posters shown whole, each linking to the shop filtered
 * to them. Christmas-branded while CHRISTMAS is true (src/data/products.ts),
 * plain "platter offers" after that. The offers themselves stay.
 */
const FEATURED = ["xmas-family-2", "xmas-family-1", "xmas-family-veg", "xmas-pizza-1"];

export function PlatterOffers() {
  const t = useT();
  const locale = useLocale();
  const all = byCat("platters");
  const featured = FEATURED.map((id) => all.find((p) => p.id === id)!).filter(Boolean);
  const from = Math.min(...all.map(effectivePrice));

  return (
    <section className="relative overflow-hidden bg-canvas-2 py-24 sm:py-28">
      <div className="relative mx-auto max-w-[88rem] px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead
            eyebrow={t(CHRISTMAS ? "sec.xmas.eyebrow" : "sec.platters.eyebrow")}
            title={t(CHRISTMAS ? "sec.xmas.title" : "sec.platters.title")}
            sub={`${t("sec.xmas.sub")} ${t("buffet.from")} ${money(from, locale)}.`}
          />
          <Reveal delay={0.1}>
            <Btn href={`/${locale}/shop?c=platters`}>{t(CHRISTMAS ? "sec.xmas.cta" : "sec.platters.cta")}</Btn>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <Link
                href={`/${locale}/shop?c=platters`}
                className="group relative block overflow-hidden rounded-3xl bg-card shadow-card ring-1 ring-line transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift"
              >
                <span className="relative block aspect-[3/4] w-full overflow-hidden">
                  <FestiveBackdrop src={p.img!} />
                  <Photo
                    src={p.img!}
                    alt={(locale === "fi" && p.nameFi) || p.name}
                    fit="contain"
                    overlay="none"
                    grade={false}
                    className="!absolute inset-0 h-full w-full"
                    imgClassName="transition-transform duration-[900ms] group-hover:scale-[1.03]"
                    sizes="(max-width:1024px) 46vw, 22vw"
                  />
                </span>
                <span className="flex items-baseline justify-between gap-2 px-4 py-3">
                  <span className="font-display text-[0.98rem] font-semibold text-ink">{(locale === "fi" && p.nameFi) || p.name}</span>
                  <span className="font-display font-semibold tabular-nums text-crimson-600">{money(effectivePrice(p), locale)}</span>
                </span>
                {CHRISTMAS && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[linear-gradient(100deg,#c1272d,#3c8248)] px-2.5 py-1 text-[0.6rem] font-black uppercase tracking-wider text-white shadow-card">
                    <Snowflake className="h-3 w-3" /> {t("tag.xmas")}
                  </span>
                )}
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-crimson-500 opacity-0 shadow-card transition-opacity duration-500 group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
