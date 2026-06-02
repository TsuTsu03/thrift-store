import type { Product } from "./types";
import { storeConfig, formatPrice } from "./config";
import { categories, categoryName } from "./categories";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatReply {
  text: string;
  /** Product slugs the assistant is recommending (rendered as cards). */
  productSlugs: string[];
}

const has = (s: string, ...keys: string[]) =>
  keys.some((k) => s.includes(k));

/** Extract a peso budget from text like "under 1500" / "1.5k" / "₱2000". */
function extractBudget(s: string): number | null {
  const k = s.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (k) return Math.round(parseFloat(k[1]) * 1000);
  const n = s.match(/(\d[\d,]{2,})/);
  if (n) return parseInt(n[1].replace(/,/g, ""), 10);
  return null;
}

function listProducts(items: Product[], max = 4): ChatReply["productSlugs"] {
  return items.slice(0, max).map((p) => p.slug);
}

/**
 * Rule-based assistant grounded in the live catalog. Understands English and
 * common Taglish phrasing (magkano, meron ba, presyo, size, padala…).
 * Used as-is when no LLM key is set, and as the data source for the LLM.
 */
export function buildReply(
  messages: ChatMessage[],
  products: Product[]
): ChatReply {
  const last = messages.filter((m) => m.role === "user").at(-1)?.content ?? "";
  const s = last.toLowerCase().trim();
  const available = products.filter((p) => p.status === "available");

  // Greeting
  if (has(s, "hi", "hello", "hey", "kumusta", "kamusta", "good ")) {
    return {
      text: `Hi! 👋 Welcome to ${storeConfig.name}. I can help you find pre-loved pieces, check sizes, prices, shipping, and payment. What are you looking for today?`,
      productSlugs: listProducts(
        available.filter((p) => p.featured),
        3
      ),
    };
  }

  // Shipping
  if (has(s, "ship", "padala", "deliver", "courier", "lbc", "j&t", "jnt", "sf")) {
    return {
      text: `🚚 ${storeConfig.shipping.note}\n\nWe ship via ${storeConfig.shipping.couriers.join(
        ", "
      )}. ${storeConfig.shipping.meetup}`,
      productSlugs: [],
    };
  }

  // Payment
  if (has(s, "pay", "gcash", "bank", "cod", "bayad", "magbayad", "payment")) {
    const p = storeConfig.payment;
    const lines = [
      p.gcash.enabled && `• GCash — ${p.gcash.number}`,
      p.bankTransfer.enabled && `• Bank (${p.bankTransfer.bank}) — ${p.bankTransfer.account}`,
      p.cod.enabled && `• Cash on Delivery — ${p.cod.note}`,
    ].filter(Boolean);
    return {
      text: `💳 We accept:\n${lines.join(
        "\n"
      )}\n\nNo payment is collected on the site — reserve an item and we'll confirm your total first.`,
      productSlugs: [],
    };
  }

  // How it works / reserve
  if (has(s, "how", "reserve", "paano", "order", "claim", "mine")) {
    return {
      text: `It's easy! Add an item to your bag and tap "Reserve". We'll hold it for you and confirm availability + total (with shipping) via your chosen contact. Then you pay and we ship. 🌿`,
      productSlugs: [],
    };
  }

  // Budget search
  const budget = extractBudget(s);
  if (budget && has(s, "under", "below", "less", "budget", "max", "baba", "lang", "around", "₱", "php", "peso", "k", "budget")) {
    const matches = available
      .filter((p) => p.price <= budget)
      .sort((a, b) => b.price - a.price);
    if (matches.length)
      return {
        text: `Here are pieces within ${formatPrice(budget)} 👇`,
        productSlugs: listProducts(matches),
      };
    return {
      text: `Hmm, I don't have items under ${formatPrice(
        budget
      )} right now. Want me to show the most affordable ones?`,
      productSlugs: listProducts(
        [...available].sort((a, b) => a.price - b.price)
      ),
    };
  }

  // Category match
  const cat = categories.find(
    (c) => s.includes(c.slug) || s.includes(c.name.toLowerCase().split(" ")[0])
  );
  if (cat) {
    const matches = available.filter((p) => p.category === cat.slug);
    return {
      text: matches.length
        ? `Here's what we have in ${categoryName(cat.slug)} 👇`
        : `No ${categoryName(cat.slug)} in stock right now, but check back soon!`,
      productSlugs: listProducts(matches),
    };
  }

  // Keyword / brand search over the catalog
  const tokens = s.split(/\s+/).filter((t) => t.length > 2);
  if (tokens.length) {
    const scored = available
      .map((p) => {
        const hay = `${p.title} ${p.brand ?? ""} ${p.description ?? ""}`.toLowerCase();
        const score = tokens.reduce((n, t) => (hay.includes(t) ? n + 1 : n), 0);
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length) {
      const mentionsAvail = has(s, "available", "meron", "stock", "may", "in stock");
      return {
        text: mentionsAvail
          ? `Yes! Here's what matches 👇`
          : `I found these for you 👇`,
        productSlugs: listProducts(scored.map((x) => x.p)),
      };
    }
  }

  // Fallback
  return {
    text: `I'm not totally sure about that one 🤔 — but you can browse everything in the shop, or message us directly on Instagram @${storeConfig.contact.instagram} and a human will help out. Here are some staff picks meanwhile:`,
    productSlugs: listProducts(available.filter((p) => p.featured), 3),
  };
}

/** Compact catalog text for grounding the LLM. */
export function catalogContext(products: Product[]): string {
  return products
    .filter((p) => p.status !== "sold")
    .map(
      (p) =>
        `- ${p.title}${p.brand ? ` (${p.brand})` : ""} | ${categoryName(
          p.category
        )} | size ${p.size ?? "n/a"} | ${p.condition} | ${formatPrice(
          p.price
        )} | ${p.status} | slug:${p.slug}`
    )
    .join("\n");
}
