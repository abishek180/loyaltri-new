"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Eyebrow, Muted, useReveal } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { formatMoney, regionConfig, type Region } from "@/lib/regions";
import { setRegionCookie } from "@/components/layout/RegionSwitch";

function Clock({ tz }: { tz: string }) {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, [tz]);
  return <span className="tabular-nums">{t ?? "--:--"}</span>;
}

/** Same role, same month: what the payslip looks like in each country. */
const slips: Record<Region, { earn: [string, number][]; deduct: [string, number | null, string?][]; note: string; foot: string }> = {
  in: {
    earn: [
      ["Basic", 80_000],
      ["HRA", 32_000],
      ["Special allowance", 28_000],
    ],
    deduct: [
      ["Provident Fund (12%, capped)", 1_800],
      ["Professional Tax", 200],
      ["TDS · new regime", 10_487],
      ["ESI", null, "Not applicable above ₹21,000 gross"],
    ],
    note: "Bank transfer · 28 Nov",
    foot: "Form 16 builds itself through the year",
  },
  ae: {
    earn: [
      ["Basic", 9_000],
      ["Housing", 4_000],
      ["Transport", 1_200],
      ["Overtime · 4.5 hrs", 640],
    ],
    deduct: [
      ["Income tax", null, "None in the UAE"],
      ["Gratuity accrual", null, "AED 525 this month · paid at exit"],
    ],
    note: "Paid via WPS · 28 Nov",
    foot: "WPS salary file (SIF) generated automatically",
  },
};

function Payslip({ region }: { region: Region }) {
  const s = slips[region];
  const gross = s.earn.reduce((a, [, v]) => a + v, 0);
  const ded = s.deduct.reduce((a, [, v]) => a + (v ?? 0), 0);
  const f = (n: number) => formatMoney(n, region);
  return (
    <div className="flex h-full flex-col rounded-[28px] bg-white p-6 text-ink shadow-[0_50px_100px_-30px_rgba(0,0,0,.6)]">
      <div className="flex items-center justify-between">
        <div>
          <div className="mono-label text-ink/40">Payslip · November</div>
          <div className="mt-1 font-medium">Field Sales Lead · {regionConfig[region].city}</div>
        </div>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-deep">{regionConfig[region].currency}</span>
      </div>

      <div className="mt-5 text-xs text-ink/45">Earnings</div>
      <ul className="mt-1.5 space-y-1.5 text-sm">
        {s.earn.map(([k, v]) => (
          <li key={k} className="flex justify-between">
            <span className="text-ink/65">{k}</span>
            <span className="tabular-nums">{f(v)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 text-xs text-ink/45">Statutory</div>
      <ul className="mt-1.5 space-y-1.5 text-sm">
        {s.deduct.map(([k, v, note]) => (
          <li key={k} className="flex justify-between gap-4">
            <span className="text-ink/65">{k}</span>
            {v !== null ? (
              <span className="tabular-nums text-ink">− {f(v)}</span>
            ) : (
              <span className="text-right text-xs text-brand-deep">{note}</span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-5">
        <div className="flex items-end justify-between rounded-2xl bg-ink p-4 text-white">
          <div>
            <div className="mono-label text-white/45">Net pay</div>
            <div className="mt-1 text-3xl font-medium tracking-[-0.04em] tabular-nums">{f(gross - ded)}</div>
          </div>
          <span className="text-xs text-brand-200">{s.note}</span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-ink/50">
          <Icon name="check" className="h-3.5 w-3.5 text-brand" />
          {s.foot}
        </div>
      </div>
    </div>
  );
}

function Side({ code, view, site, onPick, align }: { code: Region; view: Region; site: Region; onPick: (r: Region) => void; align: "left" | "right" }) {
  const c = regionConfig[code];
  const on = view === code;
  const right = align === "right";
  return (
    <div className={`flex flex-col ${right ? "lg:items-end lg:text-right" : ""}`}>
      <button
        onClick={() => onPick(code)}
        aria-pressed={on}
        className={`text-left text-[clamp(3.2rem,8.5vw,9.5rem)] leading-[0.9] font-medium tracking-[-0.05em] transition-colors duration-500 ${right ? "lg:text-right" : ""} ${
          on ? "text-white" : "text-white/12 hover:text-white/30"
        }`}
      >
        {code === "in" ? "India" : "UAE"}
      </button>
      <div className={`mono-label mt-4 flex items-center gap-2 ${on ? "text-brand-200" : "text-white/30"}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-brand" : "bg-white/30"}`} />
        HQ · {c.city} · <Clock tz={c.timeZone} />
      </div>
      <ul className={`mt-8 space-y-3 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-35"}`}>
        {c.compliance.map((x) => (
          <li key={x.title} className={`max-w-sm ${right ? "lg:ml-auto" : ""}`}>
            <div className={`flex items-center gap-2 font-medium text-white ${right ? "lg:justify-end" : ""}`}>
              <Icon name="check" className="h-4 w-4 text-brand-400" />
              {x.title}
            </div>
            <p className="mt-0.5 text-sm text-white/45">{x.body}</p>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        {code === site ? (
          <span className="rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-white/60">You&apos;re on this site</span>
        ) : (
          <Link
            href={`/${code}`}
            onClick={() => setRegionCookie(code)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-brand hover:text-white"
          >
            Open the {c.short} site <Icon name="arrow" className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

const stats: [string, string][] = [
  ["2", "Headquarters"],
  ["5", "Products, one record"],
  ["5,000+", "HR professionals"],
  ["2", "Rulebooks built in"],
];

export function RegionReach({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const [view, setView] = useState<Region>(region);
  const card = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // 3D flip between the two payslips
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const angle = view === region ? 0 : 180;
    if (first.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(el, { rotateY: angle });
      first.current = false;
      return;
    }
    gsap.to(el, { rotateY: angle, duration: 1.1, ease: "expo.inOut" });
  }, [view, region]);

  const other: Region = region === "in" ? "ae" : "in";

  return (
    <section ref={wrap} id="regions" data-theme="dark" className="grain relative overflow-hidden bg-ink py-28 text-white lg:py-36" aria-labelledby="reach-title">
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[60vw] w-[60vw] -translate-x-1/2 rounded-full bg-brand/20 blur-[140px]" aria-hidden />

      <div className="relative flex flex-col items-center px-gutter text-center">
        <Eyebrow index="07" dark>
          Local by design
        </Eyebrow>
        <h2 id="reach-title" className="display-lg mt-6 max-w-4xl">
          Two rulebooks. <Muted dark>One product.</Muted>
        </h2>
        <p data-reveal className="mt-5 max-w-lg text-white/55">
          Same role, same month, two countries. Flip the payslip and watch Loyaltri apply each country&apos;s rules.
        </p>
      </div>

      <div className="relative mt-16 grid items-start gap-14 px-gutter lg:grid-cols-[1fr_380px_1fr] lg:gap-10">
        <Side code="in" view={view} site={region} onPick={setView} align="left" />

        {/* payslip + toggle */}
        <div data-reveal className="order-first mx-auto flex w-full max-w-[380px] flex-col items-center lg:order-none">
          <div role="tablist" aria-label="Compare payslips" className="mb-6 inline-flex rounded-full border border-white/12 bg-white/[0.04] p-1">
            {(["in", "ae"] as const).map((r) => (
              <button
                key={r}
                role="tab"
                aria-selected={view === r}
                onClick={() => setView(r)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${view === r ? "bg-brand text-white" : "text-white/55 hover:text-white"}`}
              >
                {r === "in" ? "India" : "UAE"}
              </button>
            ))}
          </div>
          <div className="relative h-[520px] w-full [perspective:1600px]">
            <div ref={card} className="relative h-full w-full [transform-style:preserve-3d]">
              <div className="absolute inset-0 [backface-visibility:hidden]">
                <Payslip region={region} />
              </div>
              <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <Payslip region={other} />
              </div>
            </div>
          </div>
        </div>

        <Side code="ae" view={view} site={region} onPick={setView} align="right" />
      </div>

      {/* stat line */}
      <div className="relative mt-24 grid grid-cols-2 border-y border-white/10 lg:grid-cols-4">
        {stats.map(([v, k], i) => (
          <div key={k} data-reveal data-delay={String(i * 0.06)} className={`px-gutter py-8 lg:px-10 ${i % 2 ? "border-l border-white/10" : ""} ${i === 2 ? "lg:border-l lg:border-white/10" : ""}`}>
            <div className="text-[clamp(2.4rem,3.6vw,3.8rem)] leading-none font-medium tracking-[-0.045em]">
              {v.replace("+", "")}
              {v.includes("+") && <span className="text-brand-400">+</span>}
            </div>
            <div className="mt-2 text-sm text-white/45">{k}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
