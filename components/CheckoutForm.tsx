"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DELIVERY, taka } from "@/lib/config";
import { beginCheckout } from "@/lib/track";
type L = { id: number; sku: string; name: string; price: number };
export default function CheckoutForm({ main, upsell }: { main: L; upsell: L | null }) {
  const router = useRouter();
  const [withUp, setWithUp] = useState(false);
  const [area, setArea] = useState("dhaka");
  const [busy, setBusy] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const lines = withUp && upsell ? [main, upsell] : [main];
  const sub = lines.reduce((a, l) => a + l.price, 0);
  const ship = DELIVERY[area];
  useEffect(() => { beginCheckout([{ item_id: main.sku, item_name: main.name, price: main.price, quantity: 1 }]); }, [main]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErrs({}); setMsg("");
    const f = new FormData(e.currentTarget);
    let key = sessionStorage.getItem("pv_key");
    if (!key) { key = crypto.randomUUID().replace(/-/g, ""); sessionStorage.setItem("pv_key", key); }
    try {
      const r = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: key, name: f.get("name"), phone: f.get("phone"), area, address: f.get("address"), items: lines.map((l) => ({ variantId: l.id, qty: 1 })) }),
      });
      const d = await r.json();
      if (r.ok) {
        sessionStorage.removeItem("pv_key");
        sessionStorage.setItem("pv_last", JSON.stringify({ id: d.orderId, value: sub, shipping: ship, total: d.total, items: lines.map((l) => ({ item_id: l.sku, item_name: l.name, price: l.price, quantity: 1 })) }));
        router.push(`/order/success?o=${d.orderId}`);
        return;
      }
      if (r.status === 422 && d.fields) {
        const m: Record<string, string> = {};
        for (const k of Object.keys(d.fields)) m[k] = k === "phone" ? "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)" : "সঠিকভাবে পূরণ করুন";
        setErrs(m);
      } else setMsg(r.status === 409 ? String(d.error) : "সমস্যা হয়েছে, আবার চেষ্টা করুন।");
    } catch { setMsg("ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।"); }
    setBusy(false);
  }
  return (
    <form className="co" onSubmit={submit} noValidate>
      <div>
        <h1>অর্ডার করুন</h1>
        <label htmlFor="name">নাম</label><input id="name" name="name" autoComplete="name" />{errs.name && <div className="err">{errs.name}</div>}
        <label htmlFor="phone">মোবাইল নম্বর</label><input id="phone" name="phone" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" />{errs.phone && <div className="err">{errs.phone}</div>}
        <label htmlFor="area">ডেলিভারি এলাকা</label>
        <select id="area" value={area} onChange={(e) => setArea(e.target.value)}><option value="dhaka">ঢাকার ভেতরে</option><option value="outside">ঢাকার বাইরে</option></select>
        <label htmlFor="address">পূর্ণ ঠিকানা</label><textarea id="address" name="address" rows={3} />{errs.address && <div className="err">{errs.address}</div>}
      </div>
      <div className="sum">
        <h2 style={{ fontSize: 20 }}>অর্ডার সারাংশ</h2>
        {lines.map((l) => <div className="row" key={l.id}><span>{l.name}</span><span>{taka(l.price)}</span></div>)}
        {upsell && (
          <label className="up" htmlFor="up"><input id="up" type="checkbox" checked={withUp} onChange={(e) => setWithUp(e.target.checked)} />
            <span><strong>{upsell.name} যোগ করুন</strong> — {taka(upsell.price)}<br /><span className="muted">যেকোনো সময় বাদ দিতে পারবেন</span></span></label>
        )}
        <div className="row"><span>ডেলিভারি চার্জ</span><span>{taka(ship)}</span></div>
        <div className="row tot"><span>মোট</span><span>{taka(sub + ship)}</span></div>
        <p className="muted">পেমেন্ট: ক্যাশ অন ডেলিভারি</p>
        {msg && <div className="err" role="alert">{msg}</div>}
        <button className="btn primary" disabled={busy} type="submit">{busy ? "অপেক্ষা করুন…" : `অর্ডার কনফার্ম করুন · ${taka(sub + ship)}`}</button>
      </div>
    </form>
  );
}
