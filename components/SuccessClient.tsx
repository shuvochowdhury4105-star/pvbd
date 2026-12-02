"use client";
import { useEffect, useState } from "react";
import { purchase } from "@/lib/track";
import { taka } from "@/lib/config";
export default function SuccessClient({ orderId }: { orderId: string }) {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("pv_last");
      if (!raw) return;
      const d = JSON.parse(raw);
      if (String(d.id) !== orderId) return;
      setTotal(d.total);
      const flag = "pv_purchased_" + orderId;
      if (sessionStorage.getItem(flag)) return; // রিফ্রেশে দ্বিতীয়বার নয়
      sessionStorage.setItem(flag, "1");
      purchase(String(d.id), d.value, d.shipping, d.items);
    } catch { /* ignore */ }
  }, [orderId]);
  return (
    <main className="wrap" style={{ paddingTop: 100, paddingBottom: 60 }}>
      <h1>ধন্যবাদ! আপনার অর্ডার গ্রহণ করা হয়েছে।</h1>
      <p>অর্ডার নম্বর: <strong>#{orderId}</strong></p>
      {total !== null && <p>মোট (ক্যাশ অন ডেলিভারি): <strong>{taka(total)}</strong></p>}
      <p className="muted">আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।</p>
      <a className="btn" href="/">হোমে ফিরুন</a>
    </main>
  );
}
