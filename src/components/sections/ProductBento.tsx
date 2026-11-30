"use client";

import Link from "next/link";
import { Eyebrow, Muted, Avatar, useReveal } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { PhoneFrame, PhoneHome } from "@/components/product/PhoneMock";
import { formatMoney, regionConfig, type Region } from "@/lib/regions";
import { products } from "@/lib/content";

function Card({
  slug,
  region,
  className,
  tone = "white",
  children,
}: {
  slug: string;
  region: Region;
  className: string;
  tone?: "white" | "ink" | "brand" | "deep";
  children: React.ReactNode;
}) {
  const p = products.find((x) => x.slug === slug)!;
  const tones = {
    white: "bg-white text-ink border border-ink/6",
    ink: "bg-ink text-white",
    brand: "bg-brand text-white",
    deep: "bg-brand-900 text-white",
  };
  const sub = tone === "white" ? "text-ink/50" : "text-white/65";
  return (
    <Link
      href={`/${region}/products/${slug}`}
      data-reveal
      className={`group relative flex flex-col overflow-hidden rounded-[clamp(22px,2.2vw,34px)] p-6 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-1 lg:p-8 ${tones[tone]} ${className}`}
    >
      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <div className={`mono-label ${sub}`}>{p.tag}</div>
          <h3 className="mt-2 text-[clamp(1.45rem,1.9vw,2rem)] leading-[1.02] font-medium tracking-[-0.035em]">{p.name}</h3>
          <p className={`mt-2 max-w-xs ${sub}`}>{p.headline}</p>
        </div>
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45 ${
            tone === "white" ? "bg-ink text-white" : tone === "brand" ? "bg-white text-brand-deep" : "bg-brand text-white"
          }`}
        >
          <Icon name="arrow" />
        </span>
      </div>
      {children}
    </Link>
  );
}

/** Evercres-style pixel field. */
function Pixels() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 grid h-[34%] grid-cols-12 gap-1 p-1 opacity-90" aria-hidden>
      {Array.from({ length: 72 }, (_, i) => {
        const row = Math.floor(i / 12);
        const show = (i * 37) % 11 < 2 + row * 3;
        return <span key={i} className={`rounded-[3px] ${show ? (i % 3 ? "bg-white/25" : "bg-white/50") : ""}`} />;
      })}
    </div>
  );
}

export function ProductBento({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const r = regionConfig[region];
  const [a, b, c, d] = r.people;

  return (
    <section ref={wrap} id="products" className="relative bg-paper py-28 lg:py-36" aria-labelledby="products-title">
      <div className="flex flex-wrap items-end justify-between gap-6 px-gutter">
        <div>
          <Eyebrow index="05">The platform</Eyebrow>
          <h2 id="products-title" className="display-lg mt-6">
            Five products. <Muted>One record.</Muted>
          </h2>
        </div>
        <p data-reveal className="max-w-sm text-lg text-ink/55">
          Start with what hurts most. Every product shares the same people, policies and data, so adding the next one takes days, not a migration.
        </p>
      </div>

      <div className="mt-14 grid gap-3 px-[calc(var(--gutter)/2)] md:grid-cols-6 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
        {/* Core HR */}
        <Card slug="core-hr" region={region} className="md:col-span-6 lg:col-span-5 lg:row-span-2">
          <div className="mt-8 flex flex-1 flex-col rounded-3xl bg-paper p-5">
            <div className="flex items-center gap-4">
              <Avatar name={a} className="h-14 w-14 text-base" />
              <div>
                <div className="text-lg font-semibold tracking-[-0.02em]">{a}</div>
                <div className="text-sm text-ink/50">Operations Lead · {r.city}</div>
              </div>
              <span className="ml-auto rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-deep">Active</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-sm">
              {[
                ["Shift", "General"],
                ["Manager", c],
                ["Joined", "Mar 2022"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-white p-3">
                  <div className="text-xs text-ink/45">{k}</div>
                  <div className="mt-0.5 font-medium">{v}</div>
                </div>
              ))}
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                [region === "ae" ? "Residence visa" : "Employment contract", region === "ae" ? "Expires in 21 days" : "Signed", region === "ae"],
                ["Laptop · MacBook Air", "Assigned", false],
                ["Annual leave", "18.5 days left", false],
              ].map(([k, v, warn]) => (
                <li key={k as string} className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-3">
                  {k}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs ${warn ? "bg-ink text-white" : "bg-brand-50 text-brand-deep"}`}>{v}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-4">
              <div className="flex justify-between text-xs text-ink/45">
                <span>Attendance this week</span>
                <span className="text-brand-deep">5 / 5 on time</span>
              </div>
              <div className="mt-2 flex h-16 items-end gap-1.5">
                {[72, 88, 64, 92, 80, 30, 18].map((h, i) => (
                  <span key={i} className={`flex-1 rounded-lg ${i < 5 ? "bg-brand" : "bg-ink/8"}`} style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Payroll */}
        <Card slug="payroll" region={region} tone="ink" className="md:col-span-3 lg:col-span-4">
          <div className="mt-8">
            <div className="mono-label text-white/45">November · 214 employees</div>
            <div className="mt-2 text-[clamp(1.9rem,2.8vw,2.9rem)] leading-none font-medium tracking-[-0.04em]">{formatMoney(region === "ae" ? 1_188_080 : 26_137_760, region)}</div>
            <div className="mt-5 flex gap-1.5">
              {["Attendance", "Variables", "Review", "Approve", region === "ae" ? "WPS" : "Bank"].map((s, i) => (
                <div key={s} className="flex-1">
                  <div className={`h-1.5 rounded-full ${i < 4 ? "bg-brand" : "bg-white/15"}`} />
                  <div className="mt-1.5 text-[11px] text-white/50">{s}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Stat */}
        <div data-reveal className="relative overflow-hidden rounded-[clamp(22px,2.2vw,34px)] bg-brand p-6 text-white md:col-span-3 lg:col-span-3 lg:p-8">
          <div className="relative z-10 mono-label text-white/70">HR community</div>
          <div className="mt-3 text-[clamp(2.5rem,3.7vw,4rem)] leading-none font-semibold tracking-[-0.045em]">5,000+</div>
          <p className="mt-2 max-w-[14rem] text-white/80">HR professionals shaping what we build next.</p>
          <Pixels />
        </div>

        {/* Recruitment */}
        <Card slug="ai-recruitment" region={region} className="md:col-span-3 lg:col-span-4">
          <ul className="mt-6 space-y-2">
            {[b, d, c].map((n, i) => (
              <li key={n} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5 text-sm">
                <Avatar name={n} hue={i + 1} className="h-8 w-8 text-[10px]" />
                <span className="flex-1 font-medium">{n}</span>
                <span className="w-24">
                  <span className="block h-1.5 overflow-hidden rounded-full bg-ink/8">
                    <span className="block h-full rounded-full bg-brand" style={{ width: `${[94, 88, 81][i]}%` }} />
                  </span>
                </span>
                <span className="w-9 text-right tabular-nums text-brand-deep">{[94, 88, 81][i]}%</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Mobile */}
        <Card slug="mobile-app" region={region} tone="brand" className="min-h-[380px] md:col-span-3 lg:col-span-3">
          <div className="pointer-events-none absolute right-[-10%] bottom-[-78%] w-[58%] rotate-[-8deg] transition-transform duration-700 group-hover:-translate-y-6">
            <PhoneFrame>
              <ScaledFrame width={300} height={620}>
                <PhoneHome region={region} />
              </ScaledFrame>
            </PhoneFrame>
          </div>
        </Card>

        {/* Field — flagship */}
        <Card slug="field" region={region} tone="deep" className="min-h-[340px] md:col-span-6 lg:col-span-12">
          <span className="absolute top-6 left-1/2 z-10 hidden -translate-x-1/2 rounded-full bg-brand px-3 py-1 text-xs font-semibold lg:block">Flagship</span>
          <svg viewBox="0 0 1200 300" className="pointer-events-none absolute top-0 right-0 h-full w-full opacity-90 lg:w-[70%]" preserveAspectRatio="xMidYMid meet" aria-hidden>
            {[60, 150, 240].map((y) => (
              <line key={y} x1="0" x2="1200" y1={y} y2={y} stroke="#fff" strokeOpacity=".06" strokeWidth="10" />
            ))}
            {[200, 400, 600, 800, 1000].map((x) => (
              <line key={x} y1="0" y2="300" x1={x} x2={x} stroke="#fff" strokeOpacity=".06" strokeWidth="10" />
            ))}
            <path d="M420 260 C 560 250, 600 120, 720 140 S 900 230, 1160 60" fill="none" stroke="#694BFD" strokeWidth="4" strokeLinecap="round" />
            {[
              [420, 260],
              [720, 140],
              [930, 200],
              [1160, 60],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="11" fill={i < 3 ? "#694BFD" : "#1F1166"} stroke="#694BFD" strokeWidth="4" />
            ))}
          </svg>
          <div className="relative mt-auto flex flex-wrap gap-2 pt-10">
            {["Geo check-ins", "Route planning", "Visit reports", "Live map", "Payroll-ready travel"].map((t) => (
              <span key={t} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-white/80">
                {t}
              </span>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
