import Hero from "@/components/Hero";
import { db } from "@/lib/db";
import { taka } from "@/lib/config";
export const dynamic = "force-dynamic";
export default async function Home() {
  const products = await db.product.findMany({ where: { published: true }, include: { variants: { orderBy: { price: "asc" }, take: 1 } }, orderBy: { id: "asc" } });
  return (
    <main>
      <Hero />
      <section id="products" className="block wrap">
        <h2>আমাদের চশমা</h2>
        {products.length === 0 ? <p className="muted">পণ্য শীঘ্রই আসছে।</p> : (
          <div className="grid">
            {products.map((p) => (
              <a key={p.id} className="card" href={`/p/${p.slug}`}>
                <div className="ph">ছবি শীঘ্রই</div>
                <strong>{p.name}</strong>
                <div className="price">{p.variants[0] ? taka(p.variants[0].price) : ""}</div>
              </a>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
