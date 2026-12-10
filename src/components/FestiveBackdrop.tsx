import { Snowflake } from "lucide-react";
import { Photo } from "./Photo";
import { CHRISTMAS } from "@/data/products";

/**
 * Fills a photo frame behind a whole (uncropped) platter photo.
 *
 * At Christmas it is a small festive scene in the posters' own colours —
 * crimson into pine green, falling snow, a string of warm lights along the top
 * and two faint snowflakes. Pure CSS and two icons: no extra image requests.
 * Out of season it falls back to a blurred copy of the photo itself.
 */
const LIGHTS = ["#ffd36b", "#ff6b5e", "#8fe39a", "#ffd36b", "#7cc7ff", "#ff6b5e", "#ffd36b", "#8fe39a", "#ff6b5e"];

export function FestiveBackdrop({ src }: { src: string }) {
  if (!CHRISTMAS) {
    return <Photo src={src} alt="" className="absolute inset-0 h-full w-full scale-110 blur-xl" sizes="200px" quality={45} />;
  }
  return (
    <span aria-hidden className="absolute inset-0 block overflow-hidden">
      {/* Crimson to pine green, lit from the top like the posters. */}
      <span className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#b3262c_0%,#7a1a1f_45%,#173d24_100%)]" />
      {/* Falling snow: two offset layers of soft white dots. */}
      <span className="absolute inset-0 opacity-70 bg-[radial-gradient(circle,rgba(255,255,255,.9)_1.2px,transparent_1.6px)] bg-[length:26px_26px]" />
      <span className="absolute inset-0 opacity-40 bg-[radial-gradient(circle,rgba(255,255,255,.9)_1px,transparent_1.4px)] bg-[length:17px_17px] bg-[position:9px_6px]" />
      {/* String of lights along the top edge. */}
      <span className="absolute inset-x-0 top-0 h-7 border-b border-dashed border-white/15" />
      <span className="absolute inset-x-3 top-3 flex justify-between">
        {LIGHTS.map((c, i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full"
            style={{ background: c, boxShadow: `0 0 8px 2px ${c}99`, transform: `translateY(${i % 2 ? 5 : 0}px)` }}
          />
        ))}
      </span>
      <Snowflake className="absolute bottom-3 right-3 h-9 w-9 text-white/15" />
      <Snowflake className="absolute bottom-10 left-4 h-5 w-5 text-white/12" />
    </span>
  );
}
