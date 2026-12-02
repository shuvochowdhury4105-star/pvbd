"use client";
import { useEffect } from "react";
import { viewItem } from "@/lib/track";
export default function ViewItem({ sku, name, price }: { sku: string; name: string; price: number }) {
  useEffect(() => { viewItem({ item_id: sku, item_name: name, price, quantity: 1 }); }, [sku, name, price]);
  return null;
}
