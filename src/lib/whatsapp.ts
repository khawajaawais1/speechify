export type OrderItem = { name: string; qty: number; amount: number };

type OrderAlertParams = {
  orderId: string;
  mode: "delivery" | "pickup";
  name?: string;
  email?: string;
  phone?: string;
  note?: string;
  items: OrderItem[];
  total: number;
};

/**
 * Posts a plain-text alert to WHATSAPP_TO_NUMBER via the Meta WhatsApp Cloud
 * API. Freeform text like this only delivers within the 24-hour window after
 * that number last messaged the business number — fine for a restaurant
 * owner who messages their own bot number occasionally, but if alerts start
 * silently failing after a day of inactivity, the fix is an approved message
 * template (Meta Business Manager), not a code change here.
 */
export async function sendWhatsAppOrderAlert(p: OrderAlertParams) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_TO_NUMBER;
  if (!token || !phoneNumberId || !to) {
    console.error(
      "[whatsapp] WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_TO_NUMBER not set — skipping order alert.",
    );
    return;
  }

  const orderNumber = p.orderId.slice(-8).toUpperCase();
  const lines = [
    `New order #${orderNumber}`,
    p.mode === "pickup" ? "Pickup" : "Delivery",
    "",
    ...p.items.map((i) => `${i.qty} x ${i.name} - EUR ${i.amount.toFixed(2)}`),
    "",
    `Total: EUR ${p.total.toFixed(2)}`,
    p.name ? `Customer: ${p.name}` : "",
    p.phone ? `Phone: ${p.phone}` : "",
    p.email ? `Email: ${p.email}` : "",
    p.note ? `Note: ${p.note}` : "",
  ].filter((l) => l !== "");

  try {
    const res = await fetch(`${GRAPH}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: lines.join("\n"), preview_url: false },
      }),
    });
    if (!res.ok) {
      console.error("[whatsapp] send failed:", res.status, await res.text().catch(() => ""));
    }
  } catch (err) {
    console.error("[whatsapp] send failed:", err instanceof Error ? err.message : err);
  }
}

/** Graph API base. Meta retires each version about two years after release; override with WHATSAPP_API_VERSION. */
const GRAPH = `https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v24.0"}`;

/**
 * A value for a template variable. WhatsApp rejects variables that contain
 * line breaks, tabs or more than four spaces in a row, or that are empty.
 */
export function templateParam(v: string, max = 600) {
  const flat = v.replace(/[\r\n\t]+/g, " · ").replace(/ {2,}/g, " ").trim();
  if (!flat) return "–";
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

async function cloudApiSend(payload: Record<string, unknown>, what: string): Promise<boolean> {
  const { WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TO_NUMBER } = process.env;
  try {
    const res = await fetch(`${GRAPH}/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to: WHATSAPP_TO_NUMBER, ...payload }),
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) return true;
    console.error(`[whatsapp] Cloud API refused the ${what}:`, res.status, await res.text().catch(() => ""));
  } catch (err) {
    console.error(`[whatsapp] Cloud API ${what} failed:`, err instanceof Error ? err.message : err);
  }
  return false;
}

/**
 * Send an order to the restaurant's WhatsApp, from the server, so it arrives
 * the moment it is placed — the customer never touches WhatsApp.
 *
 * Providers, tried in order (configure any):
 *
 * 1. CallMeBot — CALLMEBOT_PHONE + CALLMEBOT_APIKEY. Free alerts to your own
 *    number; new sign-ups are sometimes closed.
 * 2. Meta WhatsApp Cloud API — WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID,
 *    WHATSAPP_TO_NUMBER, and WHATSAPP_TEMPLATE (+ WHATSAPP_TEMPLATE_LANG).
 *    A business may only send free text within 24 hours of the recipient's
 *    last message, so with a template set the order goes as that approved
 *    template (variables = `templateParams`, in order) and arrives any time.
 *    Without one, or if the template is refused, it falls back to free text.
 *    See README "Website orders on WhatsApp" for the template wording.
 *
 * Returns true only if a provider accepted the message.
 */
export async function sendWhatsAppText(body: string, templateParams?: string[]): Promise<boolean> {
  const { CALLMEBOT_PHONE, CALLMEBOT_APIKEY, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TO_NUMBER } = process.env;

  if (CALLMEBOT_PHONE && CALLMEBOT_APIKEY) {
    try {
      const url =
        `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(CALLMEBOT_PHONE)}` +
        `&text=${encodeURIComponent(body)}&apikey=${encodeURIComponent(CALLMEBOT_APIKEY)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      const txt = await res.text().catch(() => "");
      // Success reads "Message queued…"; check that first so a stray word in the page can't flip it.
      if (res.ok && (/queued|message\s+sent/i.test(txt) || !/error|invalid|not\s+(allowed|activated)/i.test(txt))) return true;
      console.error("[whatsapp] CallMeBot refused:", res.status, txt.slice(0, 300));
    } catch (err) {
      console.error("[whatsapp] CallMeBot failed:", err instanceof Error ? err.message : err);
    }
  }

  if (WHATSAPP_ACCESS_TOKEN && WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_TO_NUMBER) {
    const template = process.env.WHATSAPP_TEMPLATE;
    if (template && templateParams?.length) {
      const sent = await cloudApiSend(
        {
          type: "template",
          template: {
            name: template,
            language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
            components: [{ type: "body", parameters: templateParams.map((t) => ({ type: "text", text: templateParam(t) })) }],
          },
        },
        "template",
      );
      if (sent) return true;
    }
    if (await cloudApiSend({ type: "text", text: { body, preview_url: false } }, "text")) return true;
  }

  if (!CALLMEBOT_APIKEY && !WHATSAPP_ACCESS_TOKEN) {
    console.error("[whatsapp] No provider configured (CALLMEBOT_* or WHATSAPP_*) — order alert not sent.");
  }
  return false;
}
