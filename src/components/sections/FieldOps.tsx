"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { regionConfig, type Region } from "@/lib/regions";
import { Eyebrow, Muted, useReveal } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger, useGSAP);

const ROUTES = [
  { d: "M80 600 C 240 560, 260 420, 420 400 S 640 300, 760 330 S 980 420, 1120 260", color: "#694BFD", dur: 26 },
  { d: "M120 140 C 300 160, 380 260, 520 250 S 720 140, 860 160 S 1040 120, 1140 90", color: "#0E0C1F", dur: 30 },
  { d: "M300 680 C 340 560, 520 560, 600 480 S 700 380, 820 520 S 980 640, 1120 600", color: "#4527C2", dur: 24 },
  { d: "M40 360 C 180 330, 220 220, 340 180 S 520 80, 660 60", color: "#8A72FE", dur: 20 },
];
const STOPS = [0.02, 0.3, 0.55, 0.8, 0.98];
const TASKS = ["Stock audit", "Installation", "Client demo", "Delivery proof", "Site inspection", "Collection"];

interface FeedItem {
  id: number;
  who: string;
  what: string;
  where: string;
  time: string;
  color: string;
}

export function FieldOps({ region }: { region: Region }) {
  const r = regionConfig[region];
  const wrap = useReveal<HTMLElement>();
  const svgRef = useRef<SVGSVGElement>(null);
  const [stops, setStops] = useState<{ x: number; y: number }[][]>([]);
  const [done, setDone] = useState<number[]>(ROUTES.map(() => 0));
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [focus, setFocus] = useState<number | null>(null);
  const [km, setKm] = useState(184.2);
  const seq = useRef(0);

  const agents = r.people.map((name, i) => ({
    name,
    role: ["Sales", "Service", "Merchandiser", "Inspector"][i],
    color: ROUTES[i].color,
  }));

  // compute stop positions from actual path geometry
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ps = Array.from(svg.querySelectorAll<SVGPathElement>("[data-route]"));
    setStops(
      ps.map((p) => {
        const L = p.getTotalLength();
        return STOPS.map((f) => {
          const pt = p.getPointAtLength(L * f);
          return { x: pt.x, y: pt.y };
        });
      }),
    );
  }, []);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const svg = svgRef.current!;
      const tweens: gsap.core.Tween[] = [];

      // draw roads + routes in on enter
      if (!reduce) {
        gsap.from(svg.querySelectorAll("[data-road]"), {
          strokeDashoffset: 1400,
          strokeDasharray: 1400,
          duration: 2,
          stagger: 0.02,
          ease: "power2.out",
          scrollTrigger: { trigger: svg, start: "top 80%", once: true },
        });
        gsap.from("[data-map-tilt]", {
          rotateX: 60,
          scale: 0.85,
          opacity: 0,
          duration: 1.8,
          ease: "expo.out",
          scrollTrigger: { trigger: svg, start: "top 85%", once: true },
        });
      }

      ROUTES.forEach((route, i) => {
        const path = svg.querySelector<SVGPathElement>(`[data-route="${i}"]`)!;
        const agent = svg.querySelector<SVGGElement>(`[data-agent="${i}"]`)!;
        let last = -1;
        const tw = gsap.to(agent, {
          // agents live in the same SVG coordinate space as the path, so no alignment is needed
          motionPath: { path },
          duration: route.dur,
          ease: "none",
          repeat: -1,
          paused: true,
          onUpdate() {
            const prog = this.progress();
            const reached = STOPS.filter((s) => prog >= s).length;
            if (reached !== last) {
              if (reached > 0 && reached > last) {
                const place = r.fieldPlaces[(i + reached) % r.fieldPlaces.length];
                const now = new Date();
                const item: FeedItem = {
                  id: seq.current++,
                  who: r.people[i],
                  what: reached === 1 ? "Started route" : reached === STOPS.length ? "Route complete" : `Checked in · ${TASKS[(i + reached) % TASKS.length]}`,
                  where: place,
                  time: now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
                  color: route.color,
                };
                setFeed((f) => [item, ...f].slice(0, 5));
                setKm((k) => +(k + 1.2 + Math.random() * 2).toFixed(1));
              }
              last = reached;
              setDone((d) => d.map((v, k) => (k === i ? reached : v)));
            }
          },
        });
        tweens.push(tw);
        // stagger agents along their routes so the map is alive from the first frame
        tw.progress(reduce ? 0.6 : 0.18 + i * 0.17);
      });

      // run only while visible
      if (!reduce) {
        ScrollTrigger.create({
          trigger: svg,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.play() : t.pause())),
        });
      }
    },
    { scope: wrap, dependencies: [region] },
  );


  const roadsH = [90, 200, 310, 420, 530, 640];
  const roadsV = [150, 300, 450, 600, 750, 900, 1050];
  const visits = done.reduce((a, b) => a + Math.max(b - 1, 0), 0) + 31;

  // city blocks between the roads
  const blocks: { x: number; y: number; w: number; h: number; park: boolean }[] = [];
  roadsV.slice(0, -1).forEach((x, i) =>
    roadsH.slice(0, -1).forEach((y, j) => {
      if ((i * 7 + j * 3) % 5 === 0) return;
      blocks.push({ x: x + 14, y: y + 14, w: roadsV[i + 1] - x - 28, h: roadsH[j + 1] - y - 28, park: (i + j) % 6 === 2 });
    }),
  );

  return (
    <section ref={wrap} id="field" className="relative bg-white py-28 lg:py-36" aria-labelledby="field-title">
      <div className="px-gutter">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <Eyebrow index="03">Flagship · Loyaltri Field</Eyebrow>
            <h2 id="field-title" className="display-lg mt-6 max-w-4xl">
              Complete visibility <Muted>beyond the office.</Muted>
            </h2>
          </div>
          <div data-reveal className="max-w-sm">
            <p className="text-lg text-ink/60">
              Sales reps, technicians, merchandisers and inspectors on one live map. Visits planned, check-ins geo-verified, tasks captured on site.
            </p>
            <Link href={`/${region}/products/field`} className="group mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-ink pr-1.5 pl-5 text-sm font-medium text-white">
              Explore Loyaltri Field
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand transition-transform group-hover:rotate-45">
                <Icon name="arrow" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      <div data-reveal className="mt-14 px-[calc(var(--gutter)/2)]">
        <div className="relative overflow-hidden rounded-[clamp(24px,3vw,44px)] bg-[#ECECF3] text-ink">
          {/* map */}
          <div className="[perspective:1800px]">
            <div data-map-tilt className="origin-center [transform:rotateX(18deg)_scale(1.06)] lg:[transform:rotateX(24deg)_scale(1.1)]">
              <svg ref={svgRef} viewBox="0 0 1200 700" className="block h-[66vh] min-h-[480px] w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Simulated live map of field employees in ${r.city}`}>
                <defs>
                  <radialGradient id="fog" cx="50%" cy="50%" r="72%">
                    <stop offset="62%" stopColor="#ECECF3" stopOpacity="0" />
                    <stop offset="100%" stopColor="#ECECF3" stopOpacity="1" />
                  </radialGradient>
                  <filter id="pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0E0C1F" floodOpacity=".25" />
                  </filter>
                </defs>
                {blocks.map((b, i) => (
                  <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill={b.park ? "#E6E0FF" : "#F6F6FA"} />
                ))}
                <path d="M840 700 C 880 610, 1030 560, 1200 520 L1200 700Z" fill="#CBBDFF" fillOpacity=".7" />
                {roadsH.map((y, i) => (
                  <path key={`h${i}`} data-road d={`M0 ${y} L 1200 ${y}`} stroke="#fff" strokeWidth={i === 2 ? 16 : 9} fill="none" />
                ))}
                {roadsV.map((x, i) => (
                  <path key={`v${i}`} data-road d={`M${x} 0 L ${x} 700`} stroke="#fff" strokeWidth={i === 3 ? 16 : 9} fill="none" />
                ))}
                {r.fieldPlaces.map((p, i) => (
                  <text key={p} x={[180, 520, 880, 300, 760, 1020][i]} y={[262, 132, 242, 532, 612, 432][i]} fill="#0E0C1F" fillOpacity=".4" fontSize="12" fontWeight="600" letterSpacing="2.5" className="font-mono uppercase">
                    {p}
                  </text>
                ))}
                {ROUTES.map((rt, i) => (
                  <g key={i} opacity={focus === null || focus === i ? 1 : 0.18} style={{ transition: "opacity .4s" }}>
                    <path d={rt.d} stroke={rt.color} strokeOpacity=".16" strokeWidth="14" fill="none" strokeLinecap="round" />
                    <path data-route={i} d={rt.d} stroke={rt.color} strokeWidth="3.5" strokeLinecap="round" fill="none" />
                    {stops[i]?.map((s, k) => (
                      <g key={k} transform={`translate(${s.x} ${s.y})`}>
                        <circle r="10" fill={k < done[i] ? rt.color : "#fff"} stroke={rt.color} strokeWidth="3" style={{ transition: "fill .4s" }} />
                        {k < done[i] && <path d="M-4 0 l3 3 l5 -6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
                      </g>
                    ))}
                    <g data-agent={i} filter="url(#pin-shadow)">
                      <circle r="30" fill={rt.color} fillOpacity=".16" className="ping-soft" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
                      <circle r="17" fill={rt.color} stroke="#fff" strokeWidth="4" />
                      <text textAnchor="middle" dy="4.5" fontSize="12" fontWeight="700" fill="#fff">
                        {agents[i].name
                          .split(" ")
                          .map((x) => x[0])
                          .join("")}
                      </text>
                    </g>
                  </g>
                ))}
                <rect width="1200" height="700" fill="url(#fog)" pointerEvents="none" />
              </svg>
            </div>
          </div>

          {/* overlays */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-4 p-4 sm:p-6 lg:flex-row">
            <div className="pointer-events-auto w-full max-w-[300px] self-start rounded-[26px] bg-white p-4 shadow-[0_30px_60px_-30px_rgba(14,12,31,.4)]">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Field team · {r.city}</span>
                <span className="flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-deep">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" /> Live
                </span>
              </div>
              <ul className="mt-3 space-y-1">
                {agents.map((a, i) => (
                  <li key={a.name}>
                    <button
                      onClick={() => setFocus(focus === i ? null : i)}
                      aria-pressed={focus === i}
                      className={`w-full rounded-2xl px-3 py-2.5 text-left transition-colors ${focus === i ? "bg-brand-50" : "hover:bg-paper"}`}
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2.5 font-medium">
                          <span className="grid h-7 w-7 place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: a.color }}>
                            {a.name
                              .split(" ")
                              .map((x) => x[0])
                              .join("")}
                          </span>
                          {a.name}
                        </span>
                        <span className="text-ink/45 tabular-nums">
                          {Math.max(done[i] - 1, 0)}/{STOPS.length - 1}
                        </span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/8">
                        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(Math.max(done[i] - 1, 0) / (STOPS.length - 1)) * 100}%`, background: a.color }} />
                      </div>
                      <div className="mt-1.5 text-xs text-ink/45">{a.role}</div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pointer-events-auto hidden w-full max-w-[330px] flex-col gap-3 self-end lg:flex">
              <div className="grid grid-cols-3 gap-2">
                {[
                  ["Visits", `${visits}/52`],
                  ["On site", `${done.filter((d) => d > 0 && d < STOPS.length).length + 9}`],
                  ["Km today", km.toFixed(0)],
                ].map(([k, v], i) => (
                  <div key={k} className={`rounded-2xl p-3 shadow-[0_20px_40px_-25px_rgba(14,12,31,.4)] ${i === 0 ? "bg-brand text-white" : "bg-white"}`}>
                    <div className={`mono-label !text-[10px] ${i === 0 ? "text-white/70" : "text-ink/45"}`}>{k}</div>
                    <div className="mt-1 text-2xl font-semibold tracking-[-0.03em] tabular-nums">{v}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-[26px] bg-white p-4 shadow-[0_30px_60px_-30px_rgba(14,12,31,.4)]" aria-live="polite">
                <div className="text-sm font-semibold">Activity</div>
                <ul className="mt-3 space-y-2.5">
                  {feed.length === 0 && <li className="text-sm text-ink/40">Waiting for the first check-in…</li>}
                  {feed.map((f) => (
                    <li key={f.id} className="flex gap-3 text-sm">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: f.color }} />
                      <span className="flex-1">
                        <span className="font-medium">{f.who}</span> <span className="text-ink/55">{f.what}</span>
                        <span className="block text-xs text-ink/40">
                          {f.where} · {f.time}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-3 px-[calc(var(--gutter)/2)] text-xs text-ink/40">Simulation with fictional employees. No real location data is shown.</p>
      </div>

      <div className="mt-16 grid gap-3 px-gutter sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            ["pin", "Geo-verified check-ins", "Timestamped, location-matched, photo optional."],
            ["route", "Territory planning", "Assign visits by area and see who's closest."],
            ["file", "Forms & photos on site", "Reports captured at the visit, not at night."],
            ["wallet", "Straight into payroll", "Travel, allowances and field hours, already counted."],
          ] as const
        ).map(([ic, t, b], i) => (
          <div key={t} data-reveal data-delay={String(i * 0.06)} className="rounded-[26px] border border-ink/6 bg-paper p-6">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-white">
              <Icon name={ic} className="h-5 w-5" />
            </span>
            <div className="mt-5 text-xl font-semibold tracking-[-0.03em]">{t}</div>
            <p className="mt-1.5 text-ink/55">{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
