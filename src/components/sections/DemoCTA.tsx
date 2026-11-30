"use client";

import { useState } from "react";
import { regionConfig, type Region } from "@/lib/regions";
import { products } from "@/lib/content";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { AIOrb } from "@/components/assistant/AIOrb";
import { Lines, useReveal } from "@/components/ui/primitives";

const sizes = ["1–50", "51–200", "201–500", "500+"];

export function DemoCTA({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const r = regionConfig[region];
  const { toggle } = useAssistant();
  const [size, setSize] = useState(sizes[1]);
  const [interest, setInterest] = useState<string[]>(["payroll"]);
  const [sent, setSent] = useState(false);

  const input = "w-full border-b border-white/20 bg-transparent py-3 text-lg text-white outline-none transition-colors placeholder:text-white/30 focus:border-brand";

  return (
    <section ref={wrap} id="demo" data-theme="dark" className="relative overflow-hidden bg-ink py-28 text-white lg:py-36" aria-labelledby="demo-title">
      <div className="pointer-events-none absolute -top-[20vw] -left-[10vw] h-[60vw] w-[60vw] rounded-full bg-brand/15 blur-[140px]" />
      <div className="relative grid gap-16 px-gutter lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Lines as="h2" className="display-xl" lines={["See Loyaltri", <>on <span className="text-brand">your</span> workflows.</>]} />
          <p data-reveal className="mt-8 max-w-md text-lg text-white/60">
            30 minutes with an HR specialist in {r.city}. No slides, just your own process running on Loyaltri.
          </p>
          <ul data-reveal className="mt-8 space-y-2 text-white/70">
            {["A no-commitment product walkthrough", "Local compliance questions answered", "A rollout plan sized to your team"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand text-[10px] text-white">✓</span>
                {t}
              </li>
            ))}
          </ul>
          <button onClick={toggle} data-reveal className="ai-border mt-10 flex items-center gap-3 rounded-full bg-ink-2 py-2 pr-6 pl-2">
            <AIOrb size={40} />
            Not ready? Ask Loyaltri first
          </button>
        </div>

        <div data-reveal className="rounded-[32px] border border-white/10 bg-white/[0.03] p-6 sm:p-10">
          {sent ? (
            <div className="flex h-full min-h-[420px] flex-col justify-center" role="status">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-brand text-2xl text-white">✓</div>
              <h3 className="mt-6 text-4xl font-medium tracking-tight">You&apos;re on the calendar.</h3>
              <p className="mt-3 text-white/60">We&apos;ll email you within one business day to pick a time.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                // TODO: POST to CRM endpoint (HubSpot / Zoho) with region + interest.
                setSent(true);
              }}
              className="space-y-6"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block">
                  <span className="mono-label text-white/45">Full name</span>
                  <input required name="name" autoComplete="name" className={input} placeholder="Your name" />
                </label>
                <label className="block">
                  <span className="mono-label text-white/45">Work email</span>
                  <input required type="email" name="email" autoComplete="email" className={input} placeholder="you@company.com" />
                </label>
                <label className="block">
                  <span className="mono-label text-white/45">Company</span>
                  <input required name="company" autoComplete="organization" className={input} placeholder="Company name" />
                </label>
                <label className="block">
                  <span className="mono-label text-white/45">Phone</span>
                  <span className="flex items-center gap-2">
                    <span className="border-b border-white/20 py-3 text-lg text-white/50">{r.phonePrefix}</span>
                    <input type="tel" name="phone" autoComplete="tel-national" className={input} placeholder={region === "ae" ? "50 123 4567" : "98765 43210"} />
                  </span>
                </label>
              </div>

              <fieldset>
                <legend className="mono-label text-white/45">Team size</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button type="button" key={s} aria-pressed={size === s} onClick={() => setSize(s)} className={`rounded-full border px-4 py-2 text-sm transition-colors ${size === s ? "border-brand bg-brand text-white" : "border-white/15 hover:border-white/35"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mono-label text-white/45">Interested in</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {products.map((p) => {
                    const on = interest.includes(p.slug);
                    return (
                      <button
                        type="button"
                        key={p.slug}
                        aria-pressed={on}
                        onClick={() => setInterest((x) => (on ? x.filter((y) => y !== p.slug) : [...x, p.slug]))}
                        className={`rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-white bg-white text-ink" : "border-white/15 hover:border-white/35"}`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <input type="hidden" name="region" value={region} />

              <button type="submit" className="group flex h-16 w-full items-center justify-between rounded-full bg-brand pr-2 pl-8 text-lg font-medium text-white transition-colors hover:bg-brand-deep">
                Book my demo
                <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white transition-transform group-hover:rotate-[-45deg]">→</span>
              </button>
              <p className="text-xs text-white/35">By submitting, you agree to our Privacy Policy. We never share your details.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
