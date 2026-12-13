import { NextResponse } from "next/server";
import { PRODUCTS, effectivePrice } from "@/data/products";
import { SITE } from "@/data/site";
import { orderMessage, orderTemplateParams } from "@/lib/orderMessage";
import { sendWhatsAppText } from "@/lib/whatsapp";
import { sendRestaurantOrderEmail } from "@/lib/email";

export const runtime = "nodejs";

/**
 * Pay-at-pickup ordering (used while SITE.order.payOnline is false).
 *
 * The order is checked and priced here from the server-side catalogue, then
 * sent straight to the restaurant's WhatsApp (and email, if configured). The
 * customer only sees "order placed" if at least one of those was accepted —
 * never a success screen for an order nobody received.
 */

type Body = {
  lines: { id: string; qty: number }[];
  name?: string;
  phone?: string;
  note?: string;
  locale?: "en" | "fi";
  /** Honeypot: a hidden field real customers never fill in. */
  website?: string;
};

const MSG = {
  details: {
    fi: "Lisää nimesi ja puhelinnumerosi, jotta voimme vahvistaa tilauksen.",
    en: "Please add your name and phone number so we can confirm your order.",
  },
  empty: { fi: "Ostoskori on tyhjä.", en: "Your basket is empty." },
  minimum: {
    fi: `Noudon minimitilaus on ${SITE.order.minPickup.toFixed(2).replace(".", ",")} €.`,
    en: `Minimum order for pickup is €${SITE.order.minPickup.toFixed(2)}.`,
  },
  busy: {
    fi: "Liian monta tilausta lyhyessä ajassa. Odota hetki tai soita meille.",
    en: "Too many orders in a short time. Please wait a moment or give us a call.",
  },
  failed: {
    fi: `Tilauksen lähetys ei onnistunut. Soita meille numeroon ${SITE.phone}, niin otamme sen vastaan.`,
    en: `We couldn't send your order. Please call us on ${SITE.phone} and we'll take it by phone.`,
  },
} as const;

/* A light per-IP limit against a script flooding the restaurant's WhatsApp. */
const recent = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > 5;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: MSG.empty.fi }, { status: 400 });
  }
  const locale = body.locale === "en" ? "en" : "fi";

  // Bots fill every field; pretend success so they learn nothing.
  if (body.website) return NextResponse.json({ ok: true, orderNo: "000000" });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ error: MSG.busy[locale] }, { status: 429 });

  const name = (body.name ?? "").trim().slice(0, 80);
  const phone = (body.phone ?? "").trim().slice(0, 30);
  if (name.length < 2 || phone.replace(/\D/g, "").length < 6) {
    return NextResponse.json({ error: MSG.details[locale] }, { status: 400 });
  }

  // Re-price from the catalogue. Never trust prices from the browser.
  const lines = (body.lines ?? [])
    .map(({ id, qty }) => {
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return null;
      const q = Math.max(1, Math.min(50, Math.floor(Number(qty) || 0)));
      return { product, qty: q, total: +(effectivePrice(product) * q).toFixed(2) };
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);
  if (!lines.length) return NextResponse.json({ error: MSG.empty[locale] }, { status: 400 });

  const subtotal = +lines.reduce((s, l) => s + l.total, 0).toFixed(2);
  if (subtotal < SITE.order.minPickup) return NextResponse.json({ error: MSG.minimum[locale] }, { status: 400 });

  // Short, readable number staff can say on the phone: day + time + 2 random letters.
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const orderNo = `${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`;

  const text = orderMessage({
    orderNo,
    lines,
    mode: "pickup", // pickup only while SITE.order.delivery is off
    customer: { name, phone, address: "" },
    note: (body.note ?? "").slice(0, 480),
    subtotal,
    deliveryFee: 0,
    total: subtotal,
  });

  const params = orderTemplateParams({ orderNo, lines, customer: { name, phone, address: "" }, note: (body.note ?? "").slice(0, 480), total: subtotal });

  const [wa, mail] = await Promise.all([
    sendWhatsAppText(text, params),
    sendRestaurantOrderEmail(`New order #${orderNo} – ${name} – ${subtotal.toFixed(2)} €`, text.replace(/\*/g, "")),
  ]);

  if (!wa && !mail) {
    console.error(`[order] #${orderNo} could not be delivered to the restaurant:\n${text}`);
    return NextResponse.json({ error: MSG.failed[locale] }, { status: 502 });
  }
  return NextResponse.json({ ok: true, orderNo, total: subtotal });
}
