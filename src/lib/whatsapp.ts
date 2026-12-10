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
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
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

/**
 * Send a plain WhatsApp text to the restaurant, from the server, so an order
 * arrives the moment it is placed — the customer never touches WhatsApp.
 *
 * Two providers, tried in order; configure either (or both):
 *
 * 1. CallMeBot — free alerts to your OWN WhatsApp number. Set
 *    CALLMEBOT_PHONE (digits, country code first) and CALLMEBOT_APIKEY.
 *    Two-minute setup, see README. Best for getting started.
 * 2. Meta WhatsApp Cloud API — WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID,
 *    WHATSAPP_TO_NUMBER. Official, but freeform text only delivers inside the
 *    24-hour window (see sendWhatsAppOrderAlert above).
 *
 * Returns true only if a provider accepted the message.
 */
export async function sendWhatsAppText(body: string): Promise<boolean> {
  const { CALLMEBOT_PHONE, CALLMEBOT_APIKEY, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TO_NUMBER } = process.env;

  if (CALLMEBOT_PHONE && CALLMEBOT_APIKEY) {
    try {
      const url =
        `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(CALLMEBOT_PHONE)}` +
        `&text=${encodeURIComponent(body)}&apikey=${encodeURIComponent(CALLMEBOT_APIKEY)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      const txt = await res.text().catch(() => "");
      // CallMeBot answers 200 with an HTML page either way; failures say so in the body.
      if (res.ok && !/error|invalid|not\s+(allowed|activated)/i.test(txt)) return true;
      console.error("[whatsapp] CallMeBot refused:", res.status, txt.slice(0, 300));
    } catch (err) {
      console.error("[whatsapp] CallMeBot failed:", err instanceof Error ? err.message : err);
    }
  }

  if (WHATSAPP_ACCESS_TOKEN && WHATSAPP_PHONE_NUMBER_ID && WHATSAPP_TO_NUMBER) {
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: WHATSAPP_TO_NUMBER,
          type: "text",
          text: { body, preview_url: false },
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) return true;
      console.error("[whatsapp] Cloud API refused:", res.status, await res.text().catch(() => ""));
    } catch (err) {
      console.error("[whatsapp] Cloud API failed:", err instanceof Error ? err.message : err);
    }
  }

  if (!CALLMEBOT_APIKEY && !WHATSAPP_ACCESS_TOKEN) {
    console.error("[whatsapp] No provider configured (CALLMEBOT_* or WHATSAPP_*) — order alert not sent.");
  }
  return false;
}
