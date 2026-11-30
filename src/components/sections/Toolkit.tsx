"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import gsap from "gsap";
import type { Region } from "@/lib/regions";
import { regionConfig } from "@/lib/regions";
import type { ToolId } from "@/lib/assistant-knowledge";
import { ToolWidget, toolMeta, toolsForRegion } from "@/components/tools/Calculators";
import { TOOL_EVENT, useAssistant } from "@/components/assistant/AssistantProvider";
import { AIOrb } from "@/components/assistant/AIOrb";
import { Eyebrow, Lines, Muted, useReveal } from "@/components/ui/primitives";

export function Toolkit({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const tools = toolsForRegion(region);
  const [active, setActive] = useState<ToolId>(tools[0]);
  const { setOpen, send } = useAssistant();

  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<ToolId>).detail;
      if (toolMeta[id]) setActive(id);
    };
    window.addEventListener(TOOL_EVENT, on);
    return () => window.removeEventListener(TOOL_EVENT, on);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo("[data-tool-panel]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" });
  }, [active]);

  const meta = toolMeta[active];

  return (
    <section ref={wrap} id="toolkit" data-theme="dark" className="grain relative overflow-hidden bg-brand-900 py-28 text-white lg:py-36" aria-labelledby="toolkit-title">
      <div className="px-gutter">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow index="06" dark>
              HR Toolkit · Free · No sign-up
            </Eyebrow>
            <Lines className="display-lg mt-6" lines={["Free HR tools.", <Muted key="m" dark>Useful even if you never buy.</Muted>]} />
          </div>
          <p data-reveal className="max-w-sm text-lg text-white/55">
            {regionConfig[region].country}-specific calculators with the rules, sources and effective dates shown, not hidden.
          </p>
        </div>

        <div className="mt-14 grid gap-4 lg:grid-cols-[340px_1fr]">
          <div role="tablist" aria-label="HR tools" className="scrollbar-none flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {tools.map((id, i) => (
              <button
                key={id}
                role="tab"
                aria-selected={active === id}
                onClick={() => setActive(id)}
                className={`shrink-0 rounded-3xl border p-5 text-left transition-all lg:w-full ${
                  active === id ? "border-brand bg-brand text-white" : "border-white/10 hover:border-white/25"
                }`}
              >
                <div className={`mono-label ${active === id ? "text-white/70" : "text-white/40"}`}>
                  0{i + 1} · {toolMeta[id].region === "both" ? "IN + AE" : toolMeta[id].region.toUpperCase()}
                </div>
                <div className="mt-2 text-xl font-medium tracking-tight">{toolMeta[id].name}</div>
                <div className={`mt-1 text-sm ${active === id ? "text-white/80" : "text-white/50"}`}>{toolMeta[id].blurb}</div>
              </button>
            ))}
            <div className="hidden rounded-3xl border border-dashed border-white/15 p-5 text-sm text-white/45 lg:block">
              Coming next: {region === "ae" ? "End-of-Service Estimator, HR document templates" : "PF & ESI Calculator, HR document templates"}, AI policy drafts.
            </div>
          </div>

          <div role="tabpanel" data-tool-panel className="rounded-[32px] bg-white p-6 text-ink sm:p-8 lg:p-10">
            <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-[clamp(1.6rem,2.4vw,2.3rem)] leading-none font-medium tracking-[-0.04em]">{meta.name}</h3>
                <p className="mt-2 text-ink/55">{meta.blurb}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setOpen(true);
                    void send(`Explain how the ${meta.name.toLowerCase()} works for ${regionConfig[region].country} and what I should watch out for.`);
                  }}
                  className="ai-border flex items-center gap-2 rounded-full bg-ink py-1.5 pr-4 pl-1.5 text-sm text-white"
                >
                  <AIOrb size={28} /> Explain this
                </button>
                <Link href={`/${region}/products/${meta.product}`} className="flex items-center rounded-full border border-ink/10 px-4 text-sm hover:bg-paper">
                  Automate it in Loyaltri →
                </Link>
              </div>
            </div>
            <ToolWidget key={active} id={active} region={region} />
          </div>
        </div>
      </div>
    </section>
  );
}
