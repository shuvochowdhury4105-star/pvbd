import { NextResponse } from "next/server";
import { CheckoutInput, CheckoutError, placeOrder } from "@/lib/checkout";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const parsed = CheckoutInput.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "validation", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  try {
    const r = await placeOrder(parsed.data);
    return NextResponse.json(r, { status: r.duplicate ? 200 : 201 });
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message }, { status: 409 });
    console.error("checkout_failed"); // গ্রাহকের তথ্য লগ করা হয় না
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
