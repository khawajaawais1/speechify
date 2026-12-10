"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Flame, Leaf, ListChecks, Plus, Snowflake, Star, Store, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Photo } from "./Photo";
import { DishTile } from "./DishTile";
import { FestiveBackdrop } from "./FestiveBackdrop";
import { useCart } from "@/lib/cart";
import { useReveal } from "@/lib/reveal";
import { useLocale, useT } from "@/lib/useLocale";
import { money } from "@/lib/i18n";
import { CHRISTMAS, effectivePrice, type Product } from "@/data/products";

function Tags({ p }: { p: Product }) {
  const t = useT();
  if (!p.tags?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {p.tags.includes("chef") && (
        <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-crimson-500">
          <Star className="h-2.5 w-2.5 fill-current" /> {t("tag.chef")}
        </span>
      )}
      {(p.tags.includes("vegan") || p.tags.includes("veg")) && (
        <span className="inline-flex items-center gap-1 rounded-full bg-cardamom-100 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-cardamom-600">
          <Leaf className="h-2.5 w-2.5" /> {t(p.tags.includes("vegan") ? "tag.vegan" : "tag.veg")}
        </span>
      )}
      {p.tags.includes("spicy") && (
        <span className="inline-flex items-center gap-1 rounded-full bg-ember-100 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-ember-600">
          <Flame className="h-2.5 w-2.5" /> {t("tag.hot")}
        </span>
      )}
    </div>
  );
}

/**
 * Every item in a platter, box by box, so a customer sees exactly what they
 * get before ordering. Boxes are separated by a hairline; items are chips.
 */
function Contents({ p }: { p: Product }) {
  const t = useT();
  const locale = useLocale();
  return (
    <div>
      <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-crimson-500">{t("shop.inside")}</p>
      <dl className="mt-2 divide-y divide-line rounded-2xl border border-line bg-canvas/60">
        {p.contents!.map((b) => (
          <div key={b.title.en} className="px-3 py-2.5">
            <dt className="text-[0.68rem] font-semibold uppercase tracking-wider text-faint">{b.title[locale]}</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {b.items.map((it) => (
                <span key={it.en} className="rounded-full bg-sand px-2.5 py-1 text-[0.74rem] font-medium leading-tight text-ink">
                  {it[locale]}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Platter details window: the whole poster large, with every item box by box
 * beside it. Portalled to <body> because the card lifts on hover with a
 * transform, which would otherwise trap a `fixed` overlay inside the card.
 */
function PlatterModal({ p, onClose }: { p: Product; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  const { add } = useCart();
  const [done, setDone] = useState(false);
  const name = (locale === "fi" && p.nameFi) || p.name;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("lock");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog" aria-modal="true" aria-label={name}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        className="relative grid max-h-[94svh] w-full max-w-5xl overflow-hidden rounded-t-[2rem] bg-card shadow-lift sm:rounded-[2rem] md:grid-cols-[1.05fr_1fr]"
      >
        <button
          onClick={onClose} aria-label={t("a11y.close")}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-card hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* The poster, whole, on the festive ground. */}
        <div className="relative h-[46svh] md:h-auto md:min-h-[34rem]">
          <FestiveBackdrop src={p.img!} />
          <Photo
            src={p.img!} alt={name} fit="contain" overlay="none" grade={false}
            className="!absolute inset-0 h-full w-full"
            sizes="(max-width:768px) 100vw, 520px"
          />
        </div>

        <div className="flex min-h-0 flex-col overflow-y-auto p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-1.5">
            {CHRISTMAS && p.cat === "platters" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(100deg,#c1272d,#3c8248)] px-2.5 py-1 text-[0.62rem] font-black uppercase tracking-wider text-white">
                <Snowflake className="h-3 w-3" /> {t("tag.xmas")}
              </span>
            )}
            {p.pickupOnly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2.5 py-1 text-[0.62rem] font-black uppercase tracking-wider text-crimson-600">
                <Store className="h-3 w-3" /> {t("tag.pickupOnly")}
              </span>
            )}
          </div>
          <div className="mt-3 flex items-start justify-between gap-4 pr-10 md:pr-0">
            <h3 className="font-display text-2xl font-semibold leading-tight text-ink">{name}</h3>
            <p className="shrink-0 font-display text-2xl font-semibold tabular-nums text-crimson-600">{money(effectivePrice(p), locale)}</p>
          </div>

          <div className="mt-6"><Contents p={p} /></div>

          <div className="mt-auto flex items-center justify-between gap-3 pt-6">
            <Tags p={p} />
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={() => { add(p.id); setDone(true); setTimeout(onClose, 650); }}
              className={`flex h-12 items-center gap-2 rounded-full px-6 text-[0.88rem] font-bold text-white shadow-card transition-colors ${
                done ? "bg-cardamom-500" : "bg-crimson-grad"
              }`}
            >
              {done ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {done ? t("shop.added") : `${t("shop.add")} · ${money(effectivePrice(p), locale)}`}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add } = useCart();
  const locale = useLocale();
  const t = useT();
  const [done, setDone] = useState(false);
  const [details, setDetails] = useState(false);
  const rv = useReveal<HTMLElement>(Math.min(index, 8) * 0.045);

  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1300);
    return () => clearTimeout(id);
  }, [done]);

  const name = (locale === "fi" && p.nameFi) || p.name;
  const desc = (locale === "fi" && p.descFi) || p.desc;
  const price = effectivePrice(p);
  const hasOffer = p.offer != null && p.offer < p.price;

  return (
    <article
      ref={rv}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="rv card-sheen group flex flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-crimson-500/30 hover:shadow-lift"
    >
      <div className={`relative w-full overflow-hidden ${p.poster || p.whole ? "aspect-[3/4] bg-ink" : "aspect-[4/3]"}`}>
        {!p.img && <DishTile cat={p.cat} className="h-full w-full" />}
        {p.img && p.poster && (
          // Campaign poster: the offer is printed on it, so it is shown whole
          // (contained, ungraded) and links to the full-size file so the small
          // print on the flyer stays readable on a phone.
          <a href={p.img} target="_blank" rel="noopener" aria-label={`${t("shop.viewPoster")}: ${name}`} className="block h-full w-full">
            <Photo
              src={p.img}
              alt={name}
              fit="contain"
              grade={false}
              overlay="none"
              className="h-full w-full"
              imgClassName="transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              sizes="(max-width:640px) 92vw, (max-width:1024px) 45vw, 30vw"
            />
          </a>
        )}
        {p.img && p.whole && !p.poster && (
          // The platter poster, whole and uncropped; any spare room in the
          // frame shows the festive ground. Tapping it opens the details.
          <button
            onClick={() => setDetails(true)}
            aria-label={`${t("shop.seeInside")}: ${name}`}
            className="absolute inset-0 block cursor-zoom-in"
          >
            <FestiveBackdrop src={p.img} />
            <Photo
              src={p.img}
              alt={name}
              fit="contain"
              overlay="none"
              grade={false}
              className="!absolute inset-0 h-full w-full"
              imgClassName="transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              sizes="(max-width:640px) 92vw, (max-width:1024px) 45vw, 30vw"
            />
          </button>
        )}
        {p.img && !p.whole && !p.poster && (
          <Photo
            src={p.img}
            alt={name}
            // A packshot is a tall can on a white studio ground. Filling a 4:3
            // frame with it crops the lid and base away, so it is contained and
            // padded instead, on white so the frame and the shot's own
            // background read as one surface.
            fit={p.packshot ? "contain" : "cover"}
            grade={!p.packshot}
            overlay={p.packshot ? "none" : "tint"}
            className={`h-full w-full ${p.packshot ? "bg-white p-5" : ""}`}
            imgClassName={`transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              p.packshot ? "group-hover:scale-[1.05]" : "group-hover:scale-[1.08]"
            }`}
            sizes="(max-width:640px) 92vw, (max-width:1024px) 45vw, 30vw"
          />
        )}
        {CHRISTMAS && p.cat === "platters" && (
          // Festive marker, same red-to-green as the posters themselves.
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-[linear-gradient(100deg,#c1272d,#3c8248)] px-2.5 py-1 text-[0.62rem] font-black uppercase tracking-wider text-white shadow-card">
            <Snowflake className="h-3 w-3" /> {t("tag.xmas")}
          </span>
        )}
        {p.pickupOnly && (
          <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[0.62rem] font-black uppercase tracking-wider text-crimson-600 shadow-card">
            <Store className="h-3 w-3" /> {t("tag.pickupOnly")}
          </span>
        )}
        {hasOffer && (
          <span className="bg-crimson-grad absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[0.62rem] font-black uppercase tracking-wider text-white shadow-card">
            −{Math.round((1 - p.offer! / p.price) * 100)}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.12rem] font-semibold leading-snug text-ink">
            {name}
          </h3>
          <div className="shrink-0 text-right">
            {hasOffer && (
              <div className="text-[0.7rem] leading-none text-faint line-through">
                {money(p.price, locale)}
              </div>
            )}
            <div className="font-display text-lg font-semibold leading-tight text-crimson-600 tabular-nums">
              {money(price, locale)}
            </div>
          </div>
        </div>

        <p className="line-clamp-2 text-[0.82rem] leading-relaxed text-muted">{desc}</p>
        {p.contents && (
          <button
            onClick={() => setDetails(true)}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-crimson-500/30 px-3.5 py-1.5 text-[0.76rem] font-semibold text-crimson-600 transition-colors hover:bg-crimson-500 hover:text-white"
          >
            <ListChecks className="h-3.5 w-3.5" /> {t("shop.seeInside")}
          </button>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <Tags p={p} />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => { add(p.id); setDone(true); }}
            aria-label={`${t("shop.add")} ${name}`}
            className={`relative flex h-10 shrink-0 items-center gap-1.5 overflow-hidden rounded-full px-4 text-[0.78rem] font-bold transition-colors duration-300 ${
              done
                ? "bg-cardamom-500 text-white"
                : "bg-sand text-ink hover:bg-crimson-500 hover:text-white"
            }`}
          >
            <span key={done ? "y" : "n"} className="pop flex items-center gap-1.5">
              {done ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {done ? t("shop.added") : t("shop.add")}
            </span>
          </motion.button>
        </div>
      </div>
      <AnimatePresence>
        {details && p.contents && <PlatterModal p={p} onClose={() => setDetails(false)} />}
      </AnimatePresence>
    </article>
  );
}

/** Compact list row used on the à la carte page. */
export function MenuRow({ p, index = 0 }: { p: Product; index?: number }) {
  const { add } = useCart();
  const locale = useLocale();
  const t = useT();
  const [done, setDone] = useState(false);
  const rv = useReveal<HTMLLIElement>(Math.min(index, 10) * 0.035);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1200);
    return () => clearTimeout(id);
  }, [done]);

  const name = (locale === "fi" && p.nameFi) || p.name;
  const desc = (locale === "fi" && p.descFi) || p.desc;
  const price = effectivePrice(p);
  const hasOffer = p.offer != null && p.offer < p.price;

  return (
    <li
      ref={rv}
      className="rv group relative flex items-start gap-5 border-b border-line py-5 last:border-0"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-[1.08rem] font-semibold text-ink transition-colors group-hover:text-crimson-500">
            {name}
          </h3>
          <span className="hidden h-px flex-1 translate-y-[-2px] bg-[repeating-linear-gradient(90deg,rgba(220,195,159,.9)_0_3px,transparent_3px_7px)] sm:block" />
          <span className="flex shrink-0 items-baseline gap-1.5">
            {hasOffer && (
              <span className="text-[0.72rem] leading-none text-faint line-through">
                {money(p.price, locale)}
              </span>
            )}
            <span className="font-display text-base font-semibold tabular-nums text-crimson-600">
              {money(price, locale)}
            </span>
            {hasOffer && (
              <span className="bg-crimson-grad inline-flex items-center rounded-full px-1.5 py-0.5 text-[0.58rem] font-black uppercase tracking-wider text-white">
                −{Math.round((1 - p.offer! / p.price) * 100)}%
              </span>
            )}
          </span>
        </div>
        <p className="mt-1.5 max-w-2xl text-[0.83rem] leading-relaxed text-muted">{desc}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Tags p={p} />
          {CHRISTMAS && p.cat === "platters" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(100deg,#c1272d,#3c8248)] px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-white">
              <Snowflake className="h-2.5 w-2.5" /> {t("tag.xmas")}
            </span>
          )}
          {p.pickupOnly && (
            <span className="inline-flex items-center gap-1 rounded-full bg-saffron-100 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-crimson-500">
              <Store className="h-2.5 w-2.5" /> {t("tag.pickupOnly")}
            </span>
          )}
        </div>
      </div>
      <motion.button
        whileTap={{ scale: 0.88 }}
        onClick={() => { add(p.id); setDone(true); }}
        aria-label={`Add ${name}`}
        className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
          done
            ? "border-cardamom-500 bg-cardamom-500 text-white"
            : "border-line-strong text-ink-soft hover:border-crimson-500 hover:bg-crimson-500 hover:text-white"
        }`}
      >
        {done ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </motion.button>
    </li>
  );
}
