import { NextResponse } from "next/server";
import { getCatalogForChat } from "@/lib/data";
import { storeConfig } from "@/lib/config";
import {
  buildReply,
  catalogContext,
  type ChatMessage,
} from "@/lib/chat-engine";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let messages: ChatMessage[] = [];
  try {
    const body = await req.json();
    messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const products = await getCatalogForChat();

  // Grounded fallback always gives us relevant product cards + a safe answer.
  const grounded = buildReply(messages, products);
  const cards = grounded.productSlugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      brand: p.brand,
      price: p.price,
      image: p.images[0] ?? null,
      status: p.status,
    }));

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      text: grounded.text,
      products: cards,
      engine: "rules",
    });
  }

  // Richer answers via Claude, still grounded in the live catalog.
  const system = `You are the friendly shopping assistant for "${storeConfig.name}", a Filipino pre-loved (thrift) clothing store.
Tone: warm, concise, helpful. Reply in clear, professional English. Understand Filipino and Taglish questions, and switch to Filipino only if the customer asks for it.
Rules:
- ONLY discuss items in the catalog below. Never invent products, sizes, or prices.
- Prices are in PHP (₱). Mention exact prices when relevant.
- Encourage reserving items in the bag; explain the seller confirms total + shipping after.
- For anything you can't answer, suggest messaging @${storeConfig.contact.instagram} on Instagram.
- Keep replies under ~80 words. Don't output markdown tables or slugs.

Store info:
- Shipping: ${storeConfig.shipping.note} Couriers: ${storeConfig.shipping.couriers.join(", ")}.
- Payment: GCash, Bank transfer, COD (no payment collected on the site).

Catalog (title | category | size | condition | price | status):
${catalogContext(products)}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001",
        max_tokens: 400,
        system,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!res.ok) throw new Error(`Anthropic ${res.status}`);
    const data = await res.json();
    const text =
      data?.content?.[0]?.text?.trim() || grounded.text;

    return NextResponse.json({
      text,
      // Keep grounded product cards alongside the LLM's prose.
      products: cards,
      engine: "claude",
    });
  } catch {
    return NextResponse.json({
      text: grounded.text,
      products: cards,
      engine: "rules-fallback",
    });
  }
}
