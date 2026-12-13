import { SITE } from "@/data/site";
import type { DetailedLine, Mode } from "./cart";

/** Euro amount the Finnish way, e.g. "12,90 €", for the message the restaurant reads. */
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

export type OrderCustomer = { name: string; phone: string; address: string };

/**
 * The order as a WhatsApp message to the restaurant.
 *
 * Written in English with Finnish money formatting, whatever language the
 * customer browsed in, so the kitchen always reads one format. Platter
 * contents are spelled out too, so staff see every box without looking it up.
 */
export function orderMessage(p: {
  orderNo: string;
  lines: Pick<DetailedLine, "product" | "qty" | "total">[];
  mode: Mode;
  customer: OrderCustomer;
  note: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
}) {
  const out: string[] = [];
  out.push(`*NEW ORDER #${p.orderNo}* – website`, "");
  out.push(p.mode === "pickup" ? `*PICKUP* at ${SITE.address.street}` : "*DELIVERY*");
  out.push(`Name: ${p.customer.name.trim()}`);
  if (p.customer.phone.trim()) out.push(`Phone: ${p.customer.phone.trim()}`);
  if (p.mode === "delivery") out.push(`Address: ${p.customer.address.trim()}`);
  out.push("");
  for (const l of p.lines) {
    out.push(`${l.qty} × ${l.product.name} — ${eur(l.total)}`);
    for (const b of l.product.contents ?? []) {
      out.push(`    ${b.title.en}: ${b.items.map((i) => i.en).join(", ")}`);
    }
  }
  out.push("");
  out.push(`Subtotal: ${eur(p.subtotal)}`);
  if (p.mode === "delivery") out.push(`Delivery: ${p.deliveryFee === 0 ? "free" : eur(p.deliveryFee)}`);
  out.push(`*Total: ${eur(p.total)}*`);
  out.push(`Payment: ${p.mode === "pickup" ? "at pickup" : "on delivery"}`);
  if (p.note.trim()) out.push("", `Note: ${p.note.trim()}`);
  return out.join("\n");
}

/**
 * The same order as the six variables of the WhatsApp template `new_order`
 * (README → "Website orders on WhatsApp"), in template order:
 * {{1}} order no · {{2}} name · {{3}} phone · {{4}} items · {{5}} note · {{6}} total.
 * Kept on one line each, as WhatsApp requires; long baskets are cut short
 * and the full list is always in the email.
 */
export function orderTemplateParams(p: {
  orderNo: string;
  lines: Pick<DetailedLine, "product" | "qty" | "total">[];
  customer: OrderCustomer;
  note: string;
  total: number;
}): string[] {
  const items = p.lines
    .map((l) => {
      const boxes = (l.product.contents ?? []).map((b) => `${b.title.en}: ${b.items.map((i) => i.en).join(", ")}`);
      return `${l.qty}× ${l.product.name} (${eur(l.total)})${boxes.length ? ` [${boxes.join(" | ")}]` : ""}`;
    })
    .join(" ; ");
  return [p.orderNo, p.customer.name.trim(), p.customer.phone.trim(), items, p.note.trim() || "–", eur(p.total)];
}
