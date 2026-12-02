import SuccessClient from "@/components/SuccessClient";
export default async function Success({ searchParams }: { searchParams: Promise<{ o?: string }> }) {
  const o = String((await searchParams).o ?? "").replace(/\D/g, "");
  return <SuccessClient orderId={o} />;
}
