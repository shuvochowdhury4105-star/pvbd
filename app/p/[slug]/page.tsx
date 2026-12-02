import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { taka } from "@/lib/config";
import ViewItem from "@/components/ViewItem";
export const dynamic = "force-dynamic";
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.product.findUnique({ where: { slug }, include: { variants: { orderBy: { price: "asc" } } } });
  if (!p || !p.published) notFound();
  const v = p.variants.find((x) => x.stock > 0);
  return (
    <main className="wrap" style={{ paddingTop: 90, paddingBottom: 60 }}>
      <div className="ph" style={{ maxWidth: 520 }}>ছবি শীঘ্রই</div>
      <h1>{p.name}</h1>
      {v ? (<>
        <ViewItem sku={v.sku} name={p.name} price={v.price} />
        <p className="price" style={{ fontSize: 24 }}>{taka(v.price)}</p>
        <p className="muted">ক্যাশ অন ডেলিভারি</p>
        <a className="btn primary" style={{ maxWidth: 360, textAlign: "center" }} href={`/checkout?v=${v.id}`}>এখনই অর্ডার করুন</a>
      </>) : <p className="muted">এই মুহূর্তে স্টকে নেই।</p>}
    </main>
  );
}
