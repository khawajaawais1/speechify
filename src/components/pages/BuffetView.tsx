"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Flame, Leaf, Phone, Play, Volume2, VolumeX } from "lucide-react";
import { PageHero } from "../PageHero";
import { Photo } from "../Photo";
import { Reveal } from "../Reveal";
import { Jali } from "../Ambient";
import { Btn } from "../Button";
import { useLocale, useT } from "@/lib/useLocale";
import { INCLUDED, WEEK, type BuffetDish } from "@/data/buffet";
import { HERO_ART, PHOTOS, SITE } from "@/data/site";
import { money } from "@/lib/i18n";

/**
 * Portrait phone clip (480×848) filmed at the buffet counter. Framed as a
 * "reel" rather than forced into the site's usual 4:3 photo crop, which
 * would throw away most of a vertical shot. Sits inside an oversized "mat" —
 * a soft glow plus a wider card behind it — so it reads as a deliberately
 * framed centrepiece rather than a small clip adrift in empty space.
 */
function LiveBuffetReel() {
  const t = useT();
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(!reduce);

  const handleTap = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!playing) {
      v.muted = false;
      v.play();
      setMuted(false);
      setPlaying(true);
      return;
    }
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <div className="relative flex w-full justify-center py-4">
      {/* Warm ambient glow, wider than the clip itself, so the frame it sits
          in feels considered rather than the video floating in blank canvas. */}
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-[92%] w-[92%] max-w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(245,165,36,.28),rgba(193,39,45,.10)_65%,transparent)] blur-2xl"
      />
      {/* Mat: a card sitting behind the clip, ~1rem wider on every side. */}
      <div className="relative w-full max-w-[26rem] rounded-[2.75rem] border border-line bg-card p-3 shadow-lift sm:max-w-[29rem] sm:p-4">
        <Jali className="rounded-[2.75rem] text-crimson-500" opacity={0.05} />
        <div className="relative aspect-[480/848] overflow-hidden rounded-[2.1rem] border-4 border-white shadow-lift">
          <video
            ref={videoRef}
            src="/video/buffet-spread.mp4"
            className="grade h-full w-full object-cover"
            autoPlay={!reduce}
            muted={muted}
            loop
            playsInline
            preload="metadata"
          />
          {/* Same warm tint + foot scrim as <Photo overlay="scrim">, so the
              clip reads as part of the same photo family rather than a
              bolted-on video widget. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(150deg,rgba(255,182,63,.16),rgba(193,39,45,.08)_55%,transparent)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,19,16,0)_52%,rgba(34,19,16,.66)_100%)]"
          />

          <span className="bg-crimson-grad absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.68rem] font-black uppercase tracking-wider text-white shadow-card">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            {t("buffet.video.tag")}
          </span>

          <p className="absolute inset-x-6 bottom-[4.5rem] font-display text-[1.05rem] font-semibold leading-snug text-white drop-shadow-[0_2px_10px_rgba(0,0,0,.5)]">
            {t("buffet.video.caption")}
          </p>

          {playing ? (
            <button
              onClick={handleTap}
              aria-label={muted ? t("a11y.unmute") : t("a11y.mute")}
              className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-ink/45 text-white backdrop-blur-md transition-colors hover:bg-ink/70"
            >
              {muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
            </button>
          ) : (
            <button
              onClick={handleTap}
              aria-label={t("a11y.play")}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/92 text-crimson-600 shadow-lift transition-transform hover:scale-105">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
            </button>
          )}
        </div>

        {/* Floating accent — echoes the price medallion on the home buffet
            section, so the two pages share a visual signature. */}
        <div className="bg-sun absolute -right-4 -top-4 flex h-[4.5rem] w-[4.5rem] rotate-[8deg] items-center justify-center rounded-2xl shadow-lift ring-4 ring-white">
          <Flame className="h-7 w-7 text-white" />
        </div>
      </div>
    </div>
  );
}

type Sitting = "lunch" | "evening" | "weekend";

/** Which sitting is on right now, so the page opens on what is actually being served. */
function currentSitting(kind: "weekday" | "weekend"): Sitting {
  if (kind === "weekend") return "weekend";
  return new Date().getHours() >= 15 ? "evening" : "lunch";
}

function DishGrid({ dishes, locale }: { dishes: readonly BuffetDish[]; locale: "en" | "fi" }) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2">
      {dishes.map((d, i) => (
        <li
          key={d.name}
          style={{ ["--d" as string]: `${(i * 0.04).toFixed(2)}s` }}
          className="stagger-in flex items-center gap-2.5 border-b border-line py-3 text-[0.92rem] text-ink"
        >
          <span className="font-display text-[0.72rem] font-semibold tabular-nums text-crimson-400">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="font-medium">{(locale === "fi" && d.nameFi) || d.name}</span>
          {d.veg && <Leaf className="h-3.5 w-3.5 shrink-0 text-cardamom-500" aria-label="vegetarian" />}
        </li>
      ))}
    </ul>
  );
}

export function BuffetView() {
  const t = useT();
  const locale = useLocale();
  const today = (new Date().getDay() + 6) % 7; // Mon = 0
  const [active, setActive] = useState(today);
  const day = WEEK[active];
  const [weekdaySitting, setWeekdaySitting] = useState<"lunch" | "evening">(() =>
    currentSitting("weekday") === "evening" ? "evening" : "lunch",
  );
  const sitting: Sitting = day.kind === "weekend" ? "weekend" : weekdaySitting;
  const tier = SITE.buffet.tiers.find((x) => x.id === sitting)!;
  const showGrill = sitting !== "lunch";
  const labels = SITE.buffet.kidsLabels;

  return (
    <>
      <PageHero eyebrow={t("sec.buffet.eyebrow")} title={t("buffet.title")} sub={t("buffet.sub")} image={HERO_ART.buffet} />

      {/* Pricing: one card per sitting, each with its own children's prices,
          since those differ between lunch, evening and the weekend. */}
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {SITE.buffet.tiers.map((c, i) => (
            <Reveal
              key={c.id}
              delay={i * 0.09}
              className={`rounded-3xl border p-7 ${
                c.highlight ? "border-saffron-500/40 bg-saffron-100 shadow-card" : "border-line bg-card shadow-card"
              }`}
            >
              <p className="eyebrow">{c.label[locale]}</p>
              <p className="mt-1 text-[0.82rem] font-medium text-ink-soft">
                {c.days[locale]} · {c.time[locale]}
              </p>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-4xl font-semibold text-gradient-sun sm:text-5xl">{money(c.price, locale)}</span>
                <span className="text-[0.78rem] text-muted">{t("buffet.adult")}</span>
              </p>
              <p className="mt-3 text-[0.8rem] text-muted">
                {t("buffet.children")}: {labels.under5[locale]} {money(c.kids.under5, locale)} · {labels.age5to10[locale]}{" "}
                {money(c.kids.age5to10, locale)}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <p className="mt-6 flex items-start gap-3 rounded-2xl border border-cardamom-500/30 bg-card px-6 py-5 text-[0.9rem] font-medium leading-relaxed text-ink-soft shadow-card">
            <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-cardamom-500" />
            {t("buffet.note")}
          </p>
        </Reveal>
      </section>

      {/* Day by day */}
      <section className="mx-auto max-w-[88rem] px-5 py-20 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="flex flex-col">
            <h2 className="display-md text-ink">{t("buffet.rotation")}</h2>

            <div className="mt-8 flex gap-1.5 overflow-x-auto pb-2">
              {WEEK.map((d, i) => (
                <button
                  key={d.day.en}
                  onClick={() => setActive(i)}
                  className={`relative whitespace-nowrap rounded-full px-5 py-2.5 text-[0.8rem] font-semibold transition-colors ${
                    active === i ? "text-white" : "text-muted hover:text-ink"
                  }`}
                >
                  {active === i && (
                    <motion.span
                      layoutId="buffet-day"
                      className="bg-crimson-grad absolute inset-0 rounded-full"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative">
                    {d.day[locale]}
                    {i === today && <span className="ml-1.5 text-[0.62rem] uppercase opacity-70">•</span>}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-6 flex-1 rounded-3xl border border-crimson-500/25 bg-card px-6 py-6 shadow-card sm:px-8">
              {/* Sitting switch (weekdays) or the all-day label (weekends),
                  with the price for exactly what is shown. */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
                {day.kind === "weekday" ? (
                  <div className="inline-flex rounded-full border border-line bg-sand p-1">
                    {(["lunch", "evening"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setWeekdaySitting(s)}
                        className={`rounded-full px-4 py-2 text-[0.78rem] font-semibold transition-colors ${
                          weekdaySitting === s ? "bg-card text-crimson-600 shadow-card" : "text-muted hover:text-ink"
                        }`}
                      >
                        {t(s === "lunch" ? "buffet.lunch" : "buffet.evening")}{" "}
                        <span className="font-normal opacity-70">{SITE.buffet.tiers.find((x) => x.id === s)!.time[locale]}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="font-display text-lg font-semibold text-ink">
                    {t("buffet.allDay")} <span className="text-[0.85rem] font-normal text-muted">{day.time}</span>
                  </p>
                )}
                <p className="text-right">
                  <span className="font-display text-2xl font-semibold text-crimson-600">{money(tier.price, locale)}</span>
                  <span className="ml-1.5 text-[0.75rem] text-muted">{t("buffet.adult")}</span>
                  <span className="block text-[0.72rem] text-muted">
                    {labels.under5[locale]} {money(tier.kids.under5, locale)} · {labels.age5to10[locale]} {money(tier.kids.age5to10, locale)}
                  </span>
                </p>
              </div>

              <div key={`${active}-${sitting}`}>
                {showGrill && (
                  <div className="mt-6 rounded-2xl border border-saffron-500/30 bg-saffron-100/60 p-5">
                    <p className="flex items-center gap-2 font-display text-[1.05rem] font-semibold text-ink">
                      <Flame className="h-4 w-4 text-ember-500" />
                      {t("buffet.grill")}
                      <span className="text-[0.72rem] font-normal uppercase tracking-wider text-muted">
                        {day.kind === "weekday" ? t("buffet.eveningOnly") : t("buffet.allDayGrill")}
                      </span>
                    </p>
                    <div className="mt-3">
                      <DishGrid dishes={day.grill} locale={locale} />
                    </div>
                  </div>
                )}

                <p className="eyebrow mt-7">{t("buffet.table")}</p>
                <div className="mt-2">
                  <DishGrid dishes={day.dishes} locale={locale} />
                </div>
              </div>
            </div>
          </div>

          <aside>
            <LiveBuffetReel />
          </aside>
        </div>

        {/* Included at every sitting, every day. */}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="rounded-3xl border border-cardamom-500/25 bg-card p-6 shadow-card">
            <p className="eyebrow">{t("buffet.everyDay")}</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-3">
              {([
                ["buffet.dessert", INCLUDED.dessert],
                ["buffet.drinks", INCLUDED.drinks],
                ["buffet.kidsMenu", INCLUDED.kids],
              ] as const).map(([k, list]) => (
                <div key={k}>
                  <p className="font-display text-[0.98rem] font-semibold text-ink">{t(k)}</p>
                  <ul className="mt-2.5 space-y-2">
                    {list.map((d) => (
                      <li key={d.name} className="flex items-start gap-2.5 text-[0.82rem] text-ink-soft">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cardamom-500" />
                        {(locale === "fi" && d.nameFi) || d.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <Photo
            src={PHOTOS.buffet1}
            alt=""
            className="aspect-[4/3] w-full rounded-3xl border-4 border-white shadow-lift"
            sizes="(max-width:1024px) 92vw, 352px"
          />
        </div>
      </section>

      {/* Catering CTA */}
      <section className="mx-auto max-w-[88rem] px-5 pb-24 sm:px-8">
        <Reveal>
          <div className="bg-crimson-grad rounded-[2rem] px-8 py-12 text-center shadow-lift">
            <h3 className="display-md !text-white">
              {t("buffet.catering")}
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-[0.9rem] text-white/80">{t("sec.story.body2")}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Btn href={`/${locale}/contact`}>{t("nav.contact")}</Btn>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/12"
              >
                <Phone className="h-4 w-4" />{SITE.phone}
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
