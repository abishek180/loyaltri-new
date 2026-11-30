"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { stages } from "@/lib/content";
import type { Region } from "@/lib/regions";
import { Eyebrow, Muted } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { StageUI } from "./StageUI";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const outcomes: Record<string, string[]> = {
  recruit: ["Post to multiple job boards at once", "AI match score on every CV", "Shared shortlist for the panel"],
  onboard: ["Offer to day one on the phone", "Documents collected and verified", "IT and access requested automatically"],
  manage: ["One record per person", "Document expiry alerts", "Assets, shifts and policies attached"],
  track: ["Face ID kiosks and geo check-in", "Late, early-exit and overtime rules", "Locks straight into payroll"],
  pay: ["Variables pulled in automatically", "Review exceptions only", "Bank and WPS files generated"],
  grow: ["Goals and review cycles", "People analytics", "Promotions flow back to payroll"],
};

export function WorkInMotion({ region }: { region: Region }) {
  const root = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)", () => {
        stRef.current = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 3.2}`,
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            const s = Math.min(stages.length - 1, Math.floor(self.progress * stages.length));
            gsap.set(progressRef.current, { scaleX: self.progress });
            if (s !== stepRef.current) {
              stepRef.current = s;
              setStep(s);
            }
          },
        });
        return () => {
          stRef.current = null;
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-stage-ui]", { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" });
      gsap.from("[data-item]", { y: 10, opacity: 0, stagger: 0.03, duration: 0.6, ease: "expo.out", delay: 0.1 });
      gsap.from("[data-bar]", { scaleX: 0, transformOrigin: "left", duration: 0.9, ease: "expo.out", delay: 0.2 });
      gsap.fromTo("[data-stage-text]", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "expo.out" });
    }, root);
    return () => ctx.revert();
  }, [step]);

  const go = (i: number) => {
    const st = stRef.current;
    if (st) {
      window.scrollTo({ top: st.start + ((i + 0.5) / stages.length) * (st.end - st.start), behavior: "smooth" });
    } else {
      stepRef.current = i;
      setStep(i);
    }
  };

  const s = stages[step];

  return (
    <section ref={root} id="workflow" className="relative overflow-hidden bg-paper lg:h-screen lg:min-h-[760px]" aria-labelledby="wim-title">
      <div className="flex h-full flex-col px-gutter pt-28 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow index="01">Work in Motion</Eyebrow>
            <h2 id="wim-title" className="display-md mt-5 max-w-4xl">
              One flow from first hello <Muted>to first promotion.</Muted>
            </h2>
          </div>
          <p className="max-w-sm text-ink/55">Information enters once and lands everywhere it&apos;s needed. Scroll through it, or pick a stage.</p>
        </div>

        {/* stage pills */}
        <div className="relative mt-8" role="tablist" aria-label="Employee lifecycle stages">
          <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1 lg:gap-[0.6vw] lg:overflow-visible">
            {stages.map((st, i) => {
              const on = i === step;
              const done = i < step;
              return (
                <button
                  key={st.key}
                  role="tab"
                  aria-selected={on}
                  onClick={() => go(i)}
                  className={`relative flex h-14 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-lg font-medium tracking-[-0.025em] transition-all duration-500 lg:h-[clamp(56px,4.8vw,84px)] lg:flex-1 lg:px-0 lg:text-[clamp(1rem,1.55vw,1.75rem)] ${
                    on
                      ? "bg-brand text-white shadow-[0_20px_50px_-20px_rgba(105,75,253,.9)] lg:flex-[1.6]"
                      : done
                        ? "bg-ink text-white"
                        : "bg-[#EBEBF2] text-ink/45 hover:text-ink"
                  }`}
                >
                  {done && <Icon name="check" className="h-[0.8em] w-[0.8em]" />}
                  {st.label}
                </button>
              );
            })}
          </div>
          <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-ink/6">
            <div ref={progressRef} className="h-full origin-left scale-x-0 rounded-full bg-brand" />
          </div>
        </div>

        <div className="mt-8 grid flex-1 items-center gap-10 lg:mt-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div role="tabpanel" aria-live="polite">
            <div data-stage-text className="mono-label text-brand-deep">
              Stage 0{step + 1} / 06
            </div>
            <h3 data-stage-text className="mt-3 text-[clamp(1.8rem,2.9vw,3.1rem)] leading-[1.02] font-medium tracking-[-0.035em]">
              {s.title}
            </h3>
            <p data-stage-text className="mt-4 max-w-md text-lg text-ink/55">
              {s.body}
            </p>
            <ul className="mt-6 space-y-2.5">
              {outcomes[s.key].map((o) => (
                <li key={o} data-stage-text className="flex items-center gap-3">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 text-brand-deep">
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-[40px] bg-[radial-gradient(closest-side,#E6E0FF,transparent)]" aria-hidden />
            <div data-stage-ui key={s.key} className="relative mx-auto max-w-[640px]">
              <StageUI stage={s.key} region={region} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
