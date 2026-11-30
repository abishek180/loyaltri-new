"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORD = "loyaltri".split("");

function Row({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <div className={`flex justify-between text-[23vw] leading-[0.92] font-semibold tracking-[-0.06em] ${className}`} style={style}>
      {WORD.map((l, i) => (
        <span key={i} className="inline-block overflow-hidden px-[0.03em] pt-[0.04em] pb-[0.08em]">
          <span data-letter className="inline-block">
            {l}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Giant wordmark: letters rise in, and a brand spotlight follows the pointer. */
export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-letter]", {
          yPercent: 100,
          stagger: { each: 0.05, grid: [2, WORD.length], from: "start", axis: "x" },
          ease: "expo.out",
          duration: 1.2,
          scrollTrigger: { trigger: ref.current, start: "top 95%" },
        });
      });
    },
    { scope: ref },
  );

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const mask = "radial-gradient(circle at var(--mx) var(--my), #000 0, #000 8vw, transparent 26vw)";

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      aria-hidden
      className="relative overflow-hidden px-gutter pb-[1.5vw] select-none"
      style={{ ["--mx" as string]: "50%", ["--my" as string]: "60%" }}
    >
      <Row className="text-brand" />
      <Row
        className="absolute inset-x-[var(--gutter)] top-0 text-brand-200"
        style={{ WebkitMaskImage: mask, maskImage: mask }}
      />
    </div>
  );
}
