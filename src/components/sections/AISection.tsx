"use client";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { Eyebrow, Muted, useReveal } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import type { Region } from "@/lib/regions";

const orbit = {
  ae: ["Gratuity", "WPS payroll", "Leave salary", "Visa expiry", "Policy draft", "Attendance"],
  in: ["Gratuity", "CTC → take-home", "PF & ESI", "TDS", "Policy draft", "Attendance"],
};

const prompts = {
  ae: ["How does payroll work in the UAE?", "Calculate gratuity for an employee", "Show me how Loyaltri Field works"],
  in: ["What's my take-home on ₹18 LPA?", "Calculate gratuity for an employee", "Show me how Loyaltri Field works"],
};

export function AISection({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const { setOpen, send } = useAssistant();

  const ask = (q?: string) => {
    setOpen(true);
    if (q) void send(q);
  };

  return (
    <section ref={wrap} id="ai" className="relative overflow-hidden bg-white py-28 lg:py-36" aria-labelledby="ai-title">
      <div className="flex flex-col items-center px-gutter text-center">
        <Eyebrow index="AI">Loyaltri Intelligence</Eyebrow>
        <h2 id="ai-title" className="display-md mt-6 max-w-4xl">
          An HR expert on every page. <Muted>Ask, calculate, get it done.</Muted>
        </h2>
      </div>

      {/* orb stage */}
      <div data-reveal className="relative mx-auto mt-6 aspect-square w-[min(760px,100vw)]" aria-hidden>
        {[1, 0.78, 0.56].map((s, i) => (
          <div
            key={s}
            className="absolute top-1/2 left-1/2 rounded-full border border-brand/25"
            style={{ width: `${s * 100}%`, height: `${s * 100}%`, transform: "translate(-50%,-50%)", borderStyle: i === 1 ? "dashed" : "solid" }}
          />
        ))}

        {/* orbiting topics */}
        <div className="absolute inset-[11%] animate-[spin_60s_linear_infinite] [container-type:inline-size] motion-reduce:animate-none">
          {orbit[region].map((t, i) => {
            const a = (i / orbit[region].length) * Math.PI * 2;
            return (
              <span
                key={t}
                className="absolute top-1/2 left-1/2"
                style={{ transform: `translate(-50%,-50%) translate(${(Math.cos(a) * 50).toFixed(2)}cqw, ${(Math.sin(a) * 50).toFixed(2)}cqw)` }}
              >
                <span className="block animate-[spin_60s_linear_infinite_reverse] motion-reduce:animate-none">
                  <span className="flex items-center gap-1.5 rounded-full border border-ink/8 bg-white px-3.5 py-2 text-sm font-medium whitespace-nowrap shadow-[0_12px_30px_-14px_rgba(14,12,31,.35)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                    {t}
                  </span>
                </span>
              </span>
            );
          })}
        </div>

        {/* the orb */}
        <div className="absolute top-1/2 left-1/2 h-[34%] w-[34%] -translate-x-1/2 -translate-y-1/2">
          <div className="absolute inset-[-30%] rounded-full bg-brand/30 blur-[60px]" />
          <div className="absolute inset-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_28%,#F1EDFF_0%,#9C88FE_22%,#694BFD_48%,#4527C2_78%,#1F1166_100%)] shadow-[inset_-20px_-30px_60px_rgba(31,17,102,.45),0_40px_80px_-20px_rgba(105,75,253,.7)]">
            <div className="ai-orb absolute inset-[-20%] opacity-25 mix-blend-overlay blur-xl" />
            <div className="absolute top-[12%] left-[20%] h-[26%] w-[38%] rotate-[-20deg] rounded-full bg-white/50 blur-md" />
          </div>
          <div className="absolute inset-0 grid place-items-center text-white">
            <Icon name="sparkle" className="h-[28%] w-[28%] drop-shadow-[0_4px_12px_rgba(31,17,102,.5)]" />
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-4 flex w-[min(720px,calc(100%-2*var(--gutter)))] flex-col items-center gap-4">
        <button
          onClick={() => ask()}
          className="ai-border flex h-16 w-full items-center gap-3 rounded-full bg-white pr-2 pl-6 text-left text-ink/45 shadow-[0_30px_60px_-30px_rgba(14,12,31,.35)] transition-colors hover:text-ink/70"
        >
          <Icon name="sparkle" className="h-5 w-5 text-brand" />
          <span className="flex-1">Ask about HR, payroll or Loyaltri…</span>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white">
            <Icon name="arrow" className="h-5 w-5" />
          </span>
        </button>
        <div className="flex flex-wrap justify-center gap-2">
          {prompts[region].map((p) => (
            <button key={p} onClick={() => ask(p)} className="rounded-full border border-ink/10 px-4 py-2 text-sm text-ink/70 transition-colors hover:border-brand hover:text-brand-deep">
              {p}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
