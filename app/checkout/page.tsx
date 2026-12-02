import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { UPSELL_SKU } from "@/lib/config";
import CheckoutForm from "@/components/CheckoutForm";
export const dynamic = "force-dynamic";
export default async function Checkout({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const id = Number((await searchParams).v);
  if (!Number.isInteger(id)) notFound();
  const v = await db.variant.findUnique({ where: { id }, include: { product: true } });
  if (!v || !v.product.published || v.stock < 1) notFound();
  const u = await db.variant.findUnique({ where: { sku: UPSELL_SKU }, include: { product: true } });
  const up = u && u.product.published && u.stock > 0 && u.id !== v.id ? { id: u.id, sku: u.sku, name: u.product.name, price: u.price } : null;
  return <CheckoutForm main={{ id: v.id, sku: v.sku, name: v.product.name, price: v.price }} upsell={up} />;
}
