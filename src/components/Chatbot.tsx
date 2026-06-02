"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { storeConfig, formatPrice } from "@/lib/config";
import { cn } from "@/lib/utils";

interface CardData {
  slug: string;
  title: string;
  brand: string | null;
  price: number;
  image: string | null;
  status: string;
}
interface Msg {
  role: "user" | "assistant";
  content: string;
  products?: CardData[];
}

const suggestions = [
  "What's available?",
  "Anything under ₱1,500?",
  "How does shipping work?",
  "Show me jackets",
];

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: `Hi! 👋 I'm the ${storeConfig.shortName} assistant. Ask me about our pieces, sizes, prices, or shipping!`,
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: next.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: data.text ?? "Sorry, something went wrong.",
          products: data.products ?? [],
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `Hmm, I couldn't connect. Try messaging us on Instagram @${storeConfig.contact.instagram}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Chat with us"
        className={cn(
          "fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-900/20 transition-all hover:bg-brand-700 hover:scale-105",
          open && "scale-0 opacity-0"
        )}
      >
        <MessageCircle className="h-6 w-6" />
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent-500">
          <Sparkles className="h-2.5 w-2.5" />
        </span>
      </button>

      {/* Panel */}
      <div
        className={cn(
          "fixed bottom-0 right-0 z-50 flex h-[85vh] w-full flex-col overflow-hidden bg-cream shadow-2xl transition-all sm:bottom-5 sm:right-5 sm:h-[34rem] sm:w-[24rem] sm:rounded-3xl",
          open
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-brand-600 px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight">
                {storeConfig.shortName} Assistant
              </p>
              <p className="text-[11px] text-brand-100">
                Usually replies instantly
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="rounded-full p-1.5 transition-colors hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div key={i}>
              <div
                className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm",
                  m.role === "user"
                    ? "ml-auto bg-accent-500 text-white"
                    : "bg-white text-ink shadow-sm"
                )}
              >
                {m.content}
              </div>
              {m.products && m.products.length > 0 && (
                <div className="mt-2 space-y-2">
                  {m.products.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/product/${p.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-sand bg-white p-2 transition-colors hover:border-brand-300"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-brand-100 to-sand">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-display text-lg text-brand-600/70">
                            {(p.brand ?? p.title).charAt(0)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink">
                          {p.title}
                        </p>
                        <p className="text-xs font-semibold text-brand-700">
                          {formatPrice(p.price)}
                          {p.status !== "available" && (
                            <span className="ml-1 font-normal text-muted">
                              · {p.status}
                            </span>
                          )}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-1.5 rounded-2xl bg-white px-4 py-3 shadow-sm w-fit">
              <Dot /> <Dot delay="150ms" /> <Dot delay="300ms" />
            </div>
          )}
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2">
            {suggestions.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="shrink-0 rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 border-t border-sand bg-white p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message…"
            className="flex-1 rounded-full bg-cream px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-200"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label="Send"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-500 text-white transition-colors hover:bg-accent-600 disabled:opacity-40"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </>
  );
}

function Dot({ delay = "0ms" }: { delay?: string }) {
  return (
    <span
      className="h-2 w-2 animate-bounce rounded-full bg-brand-300"
      style={{ animationDelay: delay }}
    />
  );
}
