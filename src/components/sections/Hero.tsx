"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { AIOrb } from "@/components/assistant/AIOrb";
import { useInView, useReducedMotion } from "@/components/three/useInView";
import { ScaledFrame } from "@/components/ui/ScaledFrame";
import { DashboardMock } from "@/components/product/DashboardMock";
import { PhoneFrame, PhoneHome } from "@/components/product/PhoneMock";
import { Icon } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/primitives";
import { regionConfig, type Region } from "@/lib/regions";
import { products } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SilkRibbon = dynamic(() => import("@/components/three/SilkRibbon"), { ssr: false });

export function Hero({ region }: { region: Region }) {
  const { toggle } = useAssistant();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scroll = useRef(0);
  const { ref: ribbonRef, near, visible } = useInView<HTMLDivElement>("0px");
  const reduced = useReducedMotion();
  const r = regionConfig[region];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro
          .from("[data-hero-line]", { yPercent: 105, duration: 1.3, stagger: 0.09 }, 0.1)
          .from("[data-hero-fade]", { y: 20, opacity: 0, duration: 1, stagger: 0.06 }, 0.45)
          .from("[data-giant]", { yPercent: 40, opacity: 0, duration: 1.6 }, 0.3)
          .from("[data-device]", { y: 160, opacity: 0, duration: 1.6 }, 0.55)
          .from("[data-float]", { y: 60, opacity: 0, duration: 1.2, stagger: 0.12 }, 1);

        // Scroll: the tablet tilts up to face you, the type sinks behind it.
        gsap
          .timeline({
            scrollTrigger: {
              trigger: stage.current,
              start: "top 85%",
              end: "center 35%",
              scrub: 0.6,
              onUpdate: (s) => (scroll.current = s.progress),
            },
          })
          .fromTo("[data-tilt]", { rotateX: 26, scale: 0.9, y: 40 }, { rotateX: 0, scale: 1, y: 0, ease: "none" }, 0)
          .to("[data-giant]", { yPercent: 18, ease: "none" }, 0)
          .to("[data-float='phone']", { y: -90, ease: "none" }, 0)
          .to("[data-float='card']", { y: -50, ease: "none" }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden pt-[108px] pb-[6vw]" aria-labelledby="hero-title">
      {/* soft brand wash */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[90vh] bg-[radial-gradient(60%_60%_at_50%_0%,#E6E0FF_0%,transparent_70%)]" />

      <div className="relative z-10 px-gutter">
        <div className="flex flex-col items-center text-center">
          <div data-hero-fade className="inline-flex items-center gap-2 rounded-full border border-ink/8 bg-white py-1.5 pr-4 pl-1.5 text-sm shadow-sm">
            <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-white">New</span>
            <span className="text-ink/70">Loyaltri Field is live across {r.country === "India" ? "India" : "the UAE"}</span>
            <Icon name="arrow" className="h-3.5 w-3.5 text-brand-deep" />
          </div>

          <h1 id="hero-title" className="mt-7 text-[clamp(2.2rem,5.8vw,6.7rem)] leading-[0.95] font-medium tracking-[-0.03em] uppercase">
            <span className="block overflow-hidden pb-[0.05em]">
              <span data-hero-line className="block">
                The HR platform
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.05em]">
              <span data-hero-line className="block">
                for teams <span className="text-brand">in motion</span>
              </span>
            </span>
          </h1>
        </div>

        <div className="mt-10 grid items-end gap-8 lg:grid-cols-[1fr_auto_1fr]">
          <ul data-hero-fade className="flex flex-wrap gap-2 lg:max-w-sm" aria-label="Products">
            {products.map((p) => (
              <li key={p.slug}>
                <a href={`/${region}/products/${p.slug}`} className="mono-label flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-2 !text-[10.5px] transition-colors hover:border-brand hover:text-brand-deep">
                  {p.flagship && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
                  {p.name}
                </a>
              </li>
            ))}
          </ul>

          <div data-hero-fade className="flex flex-wrap items-center justify-center gap-3">
            <a href="#demo" className="group flex h-14 items-center gap-3 rounded-full bg-brand pr-2 pl-7 font-medium text-white shadow-[0_14px_40px_-12px_rgba(105,75,253,.8)] transition-colors hover:bg-brand-deep">
              Book a demo
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-brand-deep transition-transform group-hover:rotate-45">
                <Icon name="arrow" />
              </span>
            </a>
            <button onClick={toggle} className="ai-border flex h-14 items-center gap-3 rounded-full bg-white pr-6 pl-2 transition-colors hover:bg-paper">
              <AIOrb size={40} />
              Ask Loyaltri anything
            </button>
          </div>

          <div data-hero-fade className="flex items-center gap-4 lg:justify-end">
            <div className="flex -space-x-2.5">
              {r.people.map((n, i) => (
                <Avatar key={n} name={n} hue={i} className="h-10 w-10 text-[11px]" />
              ))}
            </div>
            <p className="max-w-[15rem] text-sm leading-snug text-ink/60">
              Hiring, people, attendance, payroll and field teams. <span className="text-ink">One connected system.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Stage */}
      <div ref={stage} className="relative mt-6 lg:mt-4">
        <div
          data-giant
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[3vw] flex justify-center text-[21.5vw] leading-[0.8] font-bold tracking-[-0.07em] select-none"
        >
          {/* barely-there chromatic watermark in the brand family */}
          <span
            className="bg-[linear-gradient(100deg,#694BFD_0%,#8A72FE_28%,#4796E3_52%,#B78CFF_74%,#694BFD_100%)] bg-clip-text text-transparent opacity-[0.16]"
          >
            LOYALTRI
          </span>
        </div>

        <div ref={ribbonRef} className="pointer-events-none absolute inset-x-0 top-[-24%] h-[120%]">
          {near && <SilkRibbon active={visible} reduced={reduced} scroll={scroll} />}
        </div>

        <div className="relative mx-auto w-[min(1180px,calc(100%-2*var(--gutter)))] pt-[2.5vw] [perspective:1800px]">
          <div data-tilt className="origin-bottom [transform-style:preserve-3d]">
            <div data-device className="rounded-[clamp(18px,2.4vw,34px)] bg-ink p-[clamp(6px,0.8vw,12px)] shadow-[0_80px_140px_-40px_rgba(14,12,31,.6),inset_0_0_0_1.5px_rgba(255,255,255,.08)]">
              <div className="overflow-hidden rounded-[clamp(12px,1.7vw,24px)]">
                <ScaledFrame width={1280} height={800}>
                  <DashboardMock region={region} />
                </ScaledFrame>
              </div>
            </div>
          </div>

          {/* floating phone */}
          <div data-float="phone" className="absolute right-[-3%] bottom-[2%] hidden w-[19%] min-w-[170px] rotate-[5deg] md:block">
            <PhoneFrame>
              <ScaledFrame width={300} height={620}>
                <PhoneHome region={region} />
              </ScaledFrame>
            </PhoneFrame>
          </div>

          {/* floating cards */}
          <div data-float="card" className="absolute top-[8%] left-[-4%] hidden w-[260px] rounded-2xl border border-ink/6 bg-white p-4 shadow-[0_30px_60px_-25px_rgba(14,12,31,.4)] lg:block">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">
                <Icon name="check" className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-semibold">Payroll approved</div>
                <div className="text-xs text-ink/50">214 payslips published · {region === "ae" ? "WPS file ready" : "bank file ready"}</div>
              </div>
            </div>
          </div>
          <div data-float="card" className="absolute bottom-[26%] left-[-6%] hidden items-center gap-3 rounded-full bg-ink py-2 pr-5 pl-2 text-sm text-white shadow-2xl lg:flex">
            <AIOrb size={32} />
            &ldquo;Who&apos;s on leave tomorrow?&rdquo;
          </div>
        </div>
      </div>
    </section>
  );
}
