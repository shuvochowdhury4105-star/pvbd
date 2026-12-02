import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { normalizeBdPhone } from "./phone";

// ডেলিভারি চার্জ — প্লেসহোল্ডার, পরে অ্যাডমিন সেটিংস থেকে আসবে
export const DELIVERY: Record<string, number> = { dhaka: 80, outside: 130 };

export const CheckoutInput = z.object({
  idempotencyKey: z.string().min(16).max(64),
  name: z.string().trim().min(2).max(80),
  phone: z.string().transform((v, ctx) => {
    const p = normalizeBdPhone(v);
    if (!p) ctx.addIssue({ code: "custom", message: "সঠিক মোবাইল নম্বর দিন" });
    return p ?? "";
  }),
  area: z.enum(["dhaka", "outside"]),
  address: z.string().trim().min(10).max(300),
  items: z.array(z.object({ variantId: z.number().int().positive(), qty: z.number().int().min(1).max(10) })).min(1).max(20),
});
export type CheckoutInput = z.infer<typeof CheckoutInput>;

export class CheckoutError extends Error {}

async function existing(key: string) {
  const o = await db.order.findUnique({ where: { idempotencyKey: key } });
  return o ? { orderId: o.id, total: o.total, duplicate: true } : null;
}

export async function placeOrder(input: CheckoutInput) {
  const dup = await existing(input.idempotencyKey);
  if (dup) return dup;
  try {
    return await db.$transaction(async (tx) => {
      const merged = new Map<number, number>();
      for (const i of input.items) merged.set(i.variantId, (merged.get(i.variantId) ?? 0) + i.qty);
      const variants = await tx.variant.findMany({
        where: { id: { in: [...merged.keys()] } },
        include: { product: true },
      });
      if (variants.length !== merged.size) throw new CheckoutError("পণ্য পাওয়া যায়নি");
      let subtotal = 0;
      const lines = [];
      for (const v of variants) {
        const qty = merged.get(v.id)!;
        if (!v.product.published) throw new CheckoutError(`${v.product.name} এখন পাওয়া যাচ্ছে না`);
        // অ্যাটমিক স্টক কমানো: স্টক না থাকলে count = 0
        const r = await tx.variant.updateMany({ where: { id: v.id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (r.count !== 1) throw new CheckoutError(`${v.product.name} স্টকে নেই`);
        subtotal += v.price * qty;
        lines.push({ variantId: v.id, sku: v.sku, product: v.product.name, label: v.label, unitPrice: v.price, qty });
      }
      const shipping = DELIVERY[input.area];
      const order = await tx.order.create({
        data: {
          idempotencyKey: input.idempotencyKey, name: input.name, phone: input.phone, area: input.area, address: input.address,
          subtotal, shipping, total: subtotal + shipping, snapshot: { lines } as Prisma.InputJsonValue,
        },
      });
      await tx.stockMovement.createMany({ data: lines.map((l) => ({ variantId: l.variantId, delta: -l.qty, reason: "order", orderId: order.id })) });
      return { orderId: order.id, total: order.total, duplicate: false };
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const dup = await existing(input.idempotencyKey);
      if (dup) return dup;
    }
    throw e;
  }
}

// স্ট্যাটাস বদল: বাতিল/ফেরত হলে স্টক একবারই ফেরত যাবে
export async function setOrderStatus(orderId: number, status: string) {
  return db.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: { status } });
    if (status !== "cancelled" && status !== "returned") return { restocked: false };
    const g = await tx.order.updateMany({ where: { id: orderId, stockRestored: false }, data: { stockRestored: true } });
    if (g.count !== 1) return { restocked: false };
    const o = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    const lines = (o.snapshot as { lines: { variantId: number; qty: number }[] }).lines;
    for (const l of lines) {
      await tx.variant.update({ where: { id: l.variantId }, data: { stock: { increment: l.qty } } });
      await tx.stockMovement.create({ data: { variantId: l.variantId, delta: l.qty, reason: "restock:" + status, orderId } });
    }
    return { restocked: true };
  });
}
