"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowRight, Flame, Play, Volume2, VolumeX } from "lucide-react";
import { SectionHead } from "./SectionHead";
import { Reveal } from "../Reveal";
import { useLocale, useT } from "@/lib/useLocale";

/**
 * Three phone clips from the restaurant's own kitchen, all of them grill
 * items on the evening/weekend buffet.
 *
 * Built to cost nothing until it is looked at:
 *  - `preload="none"` + a ~40 KB poster, so no video bytes load with the page;
 *  - each clip plays (muted) only while it is mostly on screen, and pauses
 *    as soon as it scrolls away;
 *  - no autoplay at all under reduced motion or the browser's data saver,
 *    where a tap starts it instead.
 * Only one clip can have sound at a time.
 */
const REELS = [
  { id: "grill", src: "/video/kitchen-grill.mp4", poster: "/video/kitchen-grill.jpg", label: "reels.grill", sound: false },
  { id: "tandoor", src: "/video/kitchen-tandoor.mp4", poster: "/video/kitchen-tandoor.jpg", label: "reels.tandoor", sound: true },
  { id: "lamb", src: "/video/kitchen-lamb.mp4", poster: "/video/kitchen-lamb.jpg", label: "reels.lamb", sound: true },
] as const;

type ReelId = (typeof REELS)[number]["id"];

function saveData() {
  if (typeof navigator === "undefined") return false;
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

function Reel({
  reel, index, audible, onSound,
}: {
  reel: (typeof REELS)[number];
  index: number;
  audible: boolean;
  onSound: (id: ReelId | null) => void;
}) {
  const t = useT();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.55) {
          // Autoplay is decided here, in the browser, where both inputs exist.
          if (started || (!reduce && !saveData())) v.play().then(() => setStarted(true)).catch(() => {});
        } else if (!v.paused) {
          v.pause();
          if (audible) onSound(null);
        }
      },
      { threshold: [0, 0.55] },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce, started, audible, onSound]);

  useEffect(() => {
    if (ref.current) ref.current.muted = !audible;
  }, [audible]);

  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.play().then(() => setStarted(true)).catch(() => {});
    if (reel.sound) onSound(reel.id);
  };

  return (
    <div
      className={`relative w-[72vw] max-w-[19rem] shrink-0 snap-center sm:w-auto sm:max-w-none ${
        index === 1 ? "sm:-translate-y-8" : ""
      }`}
    >
      <div className="relative aspect-[480/848] overflow-hidden rounded-[2rem] border-4 border-white bg-ink shadow-lift">
        <video
          ref={ref}
          src={reel.src}
          poster={reel.poster}
          className="grade h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="none"
          aria-label={t(reel.label)}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,19,16,.35)_0%,rgba(34,19,16,0)_22%,rgba(34,19,16,0)_55%,rgba(34,19,16,.72)_100%)]"
        />

        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-ink/45 px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-wider text-white backdrop-blur-md">
          <Flame className="h-3 w-3 text-saffron-400" />
          {t("reels.tag")}
        </span>

        <p className="absolute inset-x-5 bottom-5 pr-12 font-display text-[1.02rem] font-semibold leading-snug text-white drop-shadow-[0_2px_10px_rgba(0,0,0,.5)]">
          {t(reel.label)}
        </p>

        {!started ? (
          <button
            onClick={start}
            aria-label={t("a11y.play")}
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/92 text-crimson-600 shadow-lift transition-transform hover:scale-105">
              <Play className="ml-1 h-6 w-6 fill-current" />
            </span>
          </button>
        ) : (
          reel.sound && (
            <button
              onClick={() => onSound(audible ? null : reel.id)}
              aria-label={audible ? t("a11y.mute") : t("a11y.unmute")}
              className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink/45 text-white backdrop-blur-md transition-colors hover:bg-ink/70"
            >
              {audible ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          )
        )}
      </div>
    </div>
  );
}

export function KitchenReels() {
  const t = useT();
  const locale = useLocale();
  const [audible, setAudible] = useState<ReelId | null>(null);

  return (
    <section className="relative mx-auto max-w-[88rem] py-24 sm:py-28">
      <div className="flex flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-end sm:px-8">
        <SectionHead eyebrow={t("sec.reels.eyebrow")} title={t("sec.reels.title")} sub={t("sec.reels.sub")} />
        <Link
          href={`/${locale}/buffet`}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-crimson-600 hover:text-crimson-700"
        >
          {t("sec.reels.cta")}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <Reveal>
        <div className="mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 pt-8 sm:mx-auto sm:grid sm:max-w-5xl sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-8 [scrollbar-width:none]">
          {REELS.map((r, i) => (
            <Reel key={r.id} reel={r} index={i} audible={audible === r.id} onSound={setAudible} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
