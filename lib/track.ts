// GTM dataLayer — গ্রাহকের নাম/ফোন/ঠিকানা কখনও পাঠানো হয় না
type Item = { item_id: string; item_name: string; price: number; quantity: number };
declare global { interface Window { dataLayer?: Record<string, unknown>[] } }
export function push(event: string, ecommerce: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ...extra, ecommerce });
}
export const viewItem = (i: Item) => push("view_item", { currency: "BDT", value: i.price * i.quantity, items: [i] });
export const beginCheckout = (items: Item[]) =>
  push("begin_checkout", { currency: "BDT", value: items.reduce((a, i) => a + i.price * i.quantity, 0), items });
export const purchase = (tid: string, value: number, shipping: number, items: Item[]) =>
  push("purchase", { transaction_id: tid, currency: "BDT", value, shipping, items }, { event_id: "purchase_" + tid });
export type { Item };
