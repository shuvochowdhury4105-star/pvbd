import Script from "next/script";
import { Hind_Siliguri } from "next/font/google";
import { db } from "@/lib/db";
import "./globals.css";
export const dynamic = "force-dynamic";
const font = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], display: "swap" });
export async function generateMetadata() {
  const t = (await db.setting.findUnique({ where: { key: "metaVerification" } }))?.value ?? "";
  const m = t.match(/content=["']([^"']+)["']/); const token = (m ? m[1] : t).trim();
  return { title: "Pure Vision BD", description: "ফটোসান ও ব্লুকাট চশমা — ক্যাশ অন ডেলিভারি", other: token && /^[\w-]+$/.test(token) ? { "facebook-domain-verification": token } : {} };
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const gtm = (await db.setting.findUnique({ where: { key: "gtmId" } }))?.value ?? "";
  return (
    <html lang="bn"><body className={font.className}>
      {/^GTM-[A-Z0-9]+$/.test(gtm) && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${gtm}');`}</Script>}
      <header className="top"><a className="logo" href="/">PURE VISION BD</a></header>
      {children}
    </body></html>
  );
}
