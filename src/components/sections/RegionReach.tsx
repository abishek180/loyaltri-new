"use client";

import { useEffect, useState } from "react";
import { Eyebrow, Muted, useReveal } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/icons";
import { REGIONS, regionConfig, type Region } from "@/lib/regions";
import Link from "next/link";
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

const stats: [string, string, string, IconName][] = [
  ["Headquarters", "2", "Dubai and Bengaluru", "globe"],
  ["Products", "5", "On one employee record", "grid"],
  ["Community", "5,000+", "HR professionals", "users"],
  ["Regional rulebooks", "2", "Compliance built in", "shield"],
];

export function RegionReach({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();

  return (
    <section ref={wrap} className="relative bg-paper py-28 lg:py-36" aria-labelledby="reach-title">
      <div className="px-gutter">
        <Eyebrow index="07">Local by design</Eyebrow>
        <h2 id="reach-title" className="display-lg mt-6 max-w-5xl">
          Built across borders. <Muted>Fluent in both rulebooks.</Muted>
        </h2>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([k, v, s, ic], i) => (
            <div key={k} data-reveal data-delay={String(i * 0.06)} className="rounded-[26px] border border-ink/6 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="mono-label text-ink/45">{k}</span>
                <Icon name={ic} className="h-5 w-5 text-brand" />
              </div>
              <div className="mt-8 text-[clamp(2.6rem,4vw,4.3rem)] leading-none font-semibold tracking-[-0.045em]">
                {v.replace("+", "")}
                {v.includes("+") && <span className="text-brand">+</span>}
              </div>
              <div className="mt-2 text-ink/50">{s}</div>
            </div>
          ))}
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {REGIONS.map((code) => {
            const c = regionConfig[code];
            const on = code === region;
            return (
              <div
                key={code}
                data-reveal
                className={`relative overflow-hidden rounded-[clamp(24px,2.6vw,40px)] p-7 lg:p-10 ${on ? "bg-brand text-white" : "border border-ink/6 bg-white"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className={`mono-label ${on ? "text-white/70" : "text-ink/45"}`}>
                      HQ · {c.city} · <Clock tz={c.timeZone} />
                    </div>
                    <div className="mt-3 text-[clamp(1.9rem,2.9vw,3.1rem)] leading-none font-medium tracking-[-0.04em]">{c.country}</div>
                  </div>
                  {on ? (
                    <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-brand-deep">You&apos;re here</span>
                  ) : (
                    <Link href={`/${code}`} onClick={() => setRegionCookie(code)} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white">
                      Switch to {c.short}
                    </Link>
                  )}
                </div>
                <ul className="mt-8 grid gap-2 sm:grid-cols-2">
                  {c.compliance.map((x) => (
                    <li key={x.title} className={`rounded-2xl p-4 ${on ? "bg-white/12" : "bg-paper"}`}>
                      <div className="flex items-center gap-2 font-semibold">
                        <Icon name="check" className={`h-4 w-4 ${on ? "text-white" : "text-brand"}`} />
                        {x.title}
                      </div>
                      <p className={`mt-1 text-sm ${on ? "text-white/75" : "text-ink/55"}`}>{x.body}</p>
                    </li>
                  ))}
                </ul>
                <div className={`mt-6 text-sm ${on ? "text-white/70" : "text-ink/45"}`}>
                  Currency {c.currency} · Phone {c.phonePrefix}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
