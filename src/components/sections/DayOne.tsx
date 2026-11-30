"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useInView } from "@/components/three/useInView";
import { Eyebrow, Muted, useReveal } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/icons";
import { makeBadgeArt, type BadgeArt } from "@/components/three/badgeArt";
import { regionConfig, type Region } from "@/lib/regions";

const loadLanyard = () => import("@/components/three/Lanyard");
const Lanyard = dynamic(loadLanyard, { ssr: false });

export function DayOne({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const { ref: stageRef, near } = useInView<HTMLDivElement>("1600px");
  const [idleReady, setIdleReady] = useState(false);
  const [art, setArt] = useState<BadgeArt | null>(null);
  const [cardReady, setCardReady] = useState(false);
  const r = regionConfig[region];

  // Prepare while the browser is idle after load (code + artwork), so nothing heavy
  // happens when the visitor scrolls in. Scrolling close also triggers it.
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const go = () => {
      void loadLanyard();
      setIdleReady(true);
    };
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 3000);
  }, []);

  const prepare = idleReady || near;

  // Paint the badge with the site's own font, in idle slices.
  useEffect(() => {
    if (!prepare) return;
    let alive = true;
    document.fonts.ready
      .then(() => makeBadgeArt(region, getComputedStyle(document.body).fontFamily))
      .then((a) => alive && setArt(a));
    return () => {
      alive = false;
    };
  }, [prepare, region]);

  const steps: [string, string, string][] = [
    ["Offer signed on the phone", "Mon · 09:12", "No printing, no scanning"],
    [region === "ae" ? "Emirates ID & visa verified" : "PAN & Aadhaar verified", "Mon · 11:40", "Documents checked and stored"],
    ["Shift, manager & laptop assigned", "Tue · 10:05", "Policies inherited from the team"],
    ["Digital ID & access issued", "Wed · 16:30", "Ready before day one"],
  ];

  const record: [IconName, string, string][] = [
    ["clock", "Attendance", "Shift A starts Monday 09:00"],
    ["wallet", "Payroll", "Added to the December run"],
    ["calendar", "Leave", "Annual accrual started"],
    ["shield", "Access", "HQ, warehouse, client sites"],
  ];

  return (
    <section
      ref={wrap}
      id="day-one"
      data-theme="dark"
      className="relative overflow-hidden bg-ink text-white lg:h-[max(100vh,820px)]"
      aria-labelledby="day-one-title"
    >
      <div className="pointer-events-none absolute top-[20%] left-1/2 h-[70vw] w-[70vw] -translate-x-1/2 rounded-full bg-brand/25 blur-[150px]" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[-2vw] text-center text-[22vw] leading-[0.8] font-semibold tracking-[-0.06em] text-white/[0.04] select-none"
      >
        DAY ONE
      </div>

      {/* 3D lanyard: full-bleed on desktop so the card can swing freely */}
      <div ref={stageRef} className="relative h-[78vh] min-h-[560px] lg:absolute lg:inset-0 lg:h-auto">
        <div className={`h-full w-full transition-opacity duration-700 ${cardReady ? "opacity-100" : "opacity-0"}`}>
        {prepare && art && (
          <Lanyard
            frontImage={art.front}
            backImage={art.back}
            strapImage={art.strap}
            imageFit="cover"
            cardColor="#ffffff"
            orientation="portrait"
            finish="glossy"
            cornerRadius={0.22}
            size={0.56}
            anchor="center"
            strapLength={0.42}
            strapColor="#694BFD"
            strapWidth={0.7}
            metal="silver"
            gravity={1}
            damping={0.5}
            elasticity={0.5}
            breeze={0.35}
            interactive
            intro
            onReady={() => setCardReady(true)}
          />
        )}
        </div>
        <div className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-sm text-white/70 lg:bottom-10">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
          Drag the card · tap to flip
        </div>
      </div>

      {/* copy columns sit above the canvas but let drags through the empty middle */}
      <div className="pointer-events-none relative z-10 grid h-full gap-10 px-gutter pt-10 pb-20 lg:grid-cols-[minmax(0,26rem)_1fr_minmax(0,22rem)] lg:items-center lg:pt-28 lg:pb-28">
        <div className="pointer-events-auto">
          <Eyebrow dark>
            Day one · Onboarding
          </Eyebrow>
          <h2 id="day-one-title" className="display-md mt-6">
            Their ID is ready <Muted dark>before they are.</Muted>
          </h2>
          <p data-reveal className="mt-5 text-white/55">
            From signed offer to a working badge in three days, without a single form passed across a desk.
          </p>
          <ol className="relative mt-8 space-y-5">
            <span className="absolute top-2 bottom-2 left-[11px] w-px bg-white/12" aria-hidden />
            {steps.map(([t, when, sub], i) => (
              <li key={t} data-reveal data-delay={String(i * 0.08)} className="relative flex gap-4">
                <span className="relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Icon name="check" className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-medium">{t}</span>
                    <span className="mono-label text-brand-200">{when}</span>
                  </div>
                  <p className="text-sm text-white/45">{sub}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            href={`/${region}/products/core-hr`}
            className="group mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white pr-1.5 pl-5 text-sm font-medium text-ink"
          >
            See onboarding in Core HR
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white transition-transform group-hover:rotate-45">
              <Icon name="arrow" />
            </span>
          </Link>
        </div>

        <div aria-hidden className="hidden lg:block" />

        <div data-reveal className="pointer-events-auto rounded-[22px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Set up automatically</span>
            <span className="rounded-full bg-brand/25 px-2.5 py-0.5 text-xs text-brand-200">{r.city}</span>
          </div>
          <ul className="mt-4 space-y-2">
            {record.map(([ic, k, v]) => (
              <li key={k} className="flex items-center gap-3 rounded-2xl bg-white/[0.05] px-3 py-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
                  <Icon name={ic} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{k}</span>
                  <span className="block truncate text-sm text-white/50">{v}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-white/40">Fictional employee for illustration.</p>
        </div>
      </div>
    </section>
  );
}
