"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Reveals every [data-reveal] child of the returned ref when it scrolls in. */
export function useReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 40,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            delay: parseFloat(el.dataset.delay ?? "0"),
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          gsap.from(el.querySelectorAll("[data-line]"), {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });
      });
    },
    { scope: ref },
  );
  return ref;
}

/** Headline whose lines slide up from a mask. Pass an array of lines. */
export function Lines({ lines, className = "", as: Tag = "h2" }: { lines: React.ReactNode[]; className?: string; as?: "h1" | "h2" | "h3" }) {
  return (
    <Tag data-lines className={className}>
      {lines.map((l, i) => (
        <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.16em]">
          <span data-line className="block">
            {l}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Chip-style section label: "● 03  Loyaltri Field". */
export function Eyebrow({ index, children, dark = false }: { index?: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <div
      className={`mono-label inline-flex items-center gap-2.5 rounded-full border py-1.5 pr-3.5 pl-1.5 ${
        dark ? "border-white/12 bg-white/[0.04] text-white/60" : "border-ink/8 bg-white text-ink/55"
      }`}
    >
      {index && (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 text-[10px] tracking-normal text-white">{index}</span>
      )}
      <span>{children}</span>
    </div>
  );
}

/** Second tone of a two-tone headline. */
export function Muted({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <span className={dark ? "text-white/35" : "text-muted"}>{children}</span>;
}

/** Brand accent word. */
export function Accent({ children }: { children: React.ReactNode }) {
  return <span className="text-brand">{children}</span>;
}

/** Icon or avatar capsule that sits inline inside a headline (Opnest style). */
export function InlinePill({ children, tone = "brand" }: { children: React.ReactNode; tone?: "brand" | "ink" | "white" }) {
  const bg = tone === "brand" ? "bg-brand text-white" : tone === "ink" ? "bg-ink text-white" : "bg-white text-ink shadow-[0_8px_30px_-10px_rgba(14,12,31,.35)]";
  return (
    <span
      aria-hidden
      className={`relative mx-[0.12em] inline-flex h-[0.78em] translate-y-[0.06em] items-center gap-[0.12em] rounded-full px-[0.22em] align-baseline ${bg}`}
    >
      {children}
    </span>
  );
}

export function Avatar({ name, className = "", hue = 0 }: { name: string; className?: string; hue?: number }) {
  const palette = ["#694BFD", "#4527C2", "#0E0C1F", "#8A72FE", "#9A98AD"];
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-semibold text-white ring-2 ring-white ${className}`}
      style={{ background: palette[hue % palette.length] }}
    >
      {name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)}
    </span>
  );
}
