/**
 * ───────────────────────────────────────────────────────────────
 *  STORE CONFIG  —  EDIT THIS FILE TO REBRAND FOR EACH CLIENT
 * ───────────────────────────────────────────────────────────────
 *  Everything a thrift-store owner needs to make the site "theirs"
 *  lives here: name, tagline, contact, payment & shipping info,
 *  socials, and currency. No need to touch any other file.
 *
 *  To change the COLORS, edit the brand/accent tokens in
 *  src/app/globals.css (documented there).
 */

export const storeConfig = {
  // Identity
  name: "The Thrift Store",
  shortName: "Neat Guy",
  tagline: "Curated pre-loved pieces, laundered & ready to wear.",
  description:
    "Affordable authentic thrift finds for the modern Filipino. Every item is hand-picked, inspected, and freshly laundered before it reaches you.",
  // Put your logo in /public and reference it here, or leave "" to use the text logo.
  logo: "",

  // Currency
  currency: {
    code: "PHP",
    symbol: "₱",
    locale: "en-PH"
  },

  // Contact & socials
  contact: {
    instagram: "theneatguy.ph",
    instagramUrl: "https://instagram.com/theneatguy.ph",
    facebook: "",
    messenger: "",
    phone: "0917 000 0000",
    email: "hello@theneatguy.ph",
    location: "Metro Manila, Philippines"
  },

  // Payment options shown at checkout (PH-friendly)
  payment: {
    gcash: {
      enabled: true,
      number: "0917 000 0000",
      name: "Juan Dela Cruz"
    },
    bankTransfer: {
      enabled: true,
      bank: "BPI",
      account: "0000 0000 00",
      name: "Juan Dela Cruz"
    },
    cod: {
      enabled: true,
      note: "Cash on Delivery available within Metro Manila only."
    }
  },

  // Shipping
  shipping: {
    note: "Shipping fee is shouldered by the buyer (J&T / standard courier). Exact fee is confirmed by the seller after reservation.",
    couriers: ["J&T Express", "LBC", "Flash Express"],
    meetup: "Meet-ups available — coordinate after reserving."
  },

  // Reservation policy text shown to buyers
  reservationPolicy:
    "Reserve an item to hold it for 24 hours. The seller will confirm availability and total (with shipping) via your chosen contact method. No payment is collected on this site.",

  // Feature flags
  features: {
    chatbot: true,
    reviews: false // ready to enable later
  }
} as const;

export type StoreConfig = typeof storeConfig;

/** Format a number as the store's currency, e.g. 1599 -> "₱1,599" */
export function formatPrice(amount: number): string {
  return `${storeConfig.currency.symbol}${new Intl.NumberFormat(
    storeConfig.currency.locale,
    { maximumFractionDigits: 0 }
  ).format(amount)}`;
}
