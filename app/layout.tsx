import Script from "next/script";
import { PrismaClient } from "@prisma/client";
export const revalidate = 60;
const db = new PrismaClient();
export async function generateMetadata() {
  const t = (await db.setting.findUnique({ where: { key: "metaVerification" } }))?.value ?? "";
  const m = t.match(/content=["']([^"']+)["']/); const token = (m ? m[1] : t).trim();
  return { title: "Pure Vision BD", other: token && /^[\w-]+$/.test(token) ? { "facebook-domain-verification": token } : {} };
}
export default async function Root({ children }: { children: React.ReactNode }) {
  const gtm = (await db.setting.findUnique({ where: { key: "gtmId" } }))?.value ?? "";
  return (<html lang="bn"><body>
    {/^GTM-[A-Z0-9]+$/.test(gtm) && <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${gtm}');`}</Script>}
    {children}</body></html>);
}
