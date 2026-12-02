"use client";
import { useEffect, useState } from "react";
const S = [
  { k: "ইনডোর ক্লিয়ার", h: ["ঘরের ভেতরে,", "একদম ক্লিয়ার।"], p: "অফিস বা ঘরে লেন্স থাকে স্বচ্ছ, দৃষ্টি থাকে পরিষ্কার।", bg: "linear-gradient(160deg,#fff6ee,#ffe2cb 55%,#ffcdae)", lens: "rgba(255,255,255,.15)", dark: false },
  { k: "আউটডোর ডার্ক", h: ["রোদ বাড়লে,", "লেন্স নিজেই কালো।"], p: "তীব্র রোদে ফটোসান লেন্স গাঢ় হয়ে চোখকে আরাম দেয়।", bg: "linear-gradient(160deg,#f3fbff,#cdeeff 58%,#8fd4fb)", lens: "rgba(13,15,18,.9)", dark: false },
  { k: "প্রেসক্রিপশন ফিট", h: ["আপনার পাওয়ারে,", "নিখুঁত ফিট।"], p: "ডান ও বাম চোখের পাওয়ার দিয়ে অর্ডার করুন, লেন্স হবে আপনার মাপে।", bg: "linear-gradient(160deg,#0b2a4a,#0a4f86 55%,#0BADFE)", lens: "rgba(11,173,254,.35)", dark: true },
];
export default function Hero() {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  useEffect(() => {
    if (!play || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % S.length), 5200);
    return () => clearTimeout(t);
  }, [i, play]);
  const s = S[i];
  return (
    <section className="hero" style={{ background: s.bg, color: s.dark ? "#fff" : "#202124" }} aria-label="Pure Vision BD হিরো">
      <div className="hero-copy">
        <h1>{s.h[0]}<br />{s.h[1]}</h1>
        <p>{s.p}</p>
        <a className="cta" href="#products">অর্ডার করুন</a>
        <div className="hero-ctl">
          <span>{s.k}</span>
          {S.map((x, n) => <button key={n} className={"seg" + (n === i ? " on" : "")} aria-label={x.k} onClick={() => { setPlay(false); setI(n); }} />)}
          <button className="pp" aria-label={play ? "থামান" : "চালান"} onClick={() => setPlay(!play)}>{play ? "Ⅱ" : "▶"}</button>
        </div>
      </div>
      <svg className="hero-glasses" viewBox="0 0 640 290" role="img" aria-label="চশমা">
        <path d="M92 92L40 100Q18 106 14 140L16 214M548 92L600 100Q622 106 626 140L624 214" fill="none" stroke="#1b1c20" strokeWidth="13" strokeLinecap="round" />
        <g stroke="#1b1c20" strokeWidth="15" strokeLinejoin="round" style={{ fill: s.lens, transition: "fill .9s" }}>
          <path d="M92 82H282Q304 82 302 104L292 152Q282 204 230 204H156Q102 204 94 152L88 104Q88 82 92 82Z" />
          <path d="M548 82H358Q336 82 338 104L348 152Q358 204 410 204H484Q538 204 546 152L552 104Q552 82 548 82Z" />
        </g>
        <path d="M302 96Q320 78 338 96" fill="none" stroke="#1b1c20" strokeWidth="11" strokeLinecap="round" />
      </svg>
    </section>
  );
}
