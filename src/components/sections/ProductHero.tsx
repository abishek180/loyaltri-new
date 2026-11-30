"use client";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { AIOrb } from "@/components/assistant/AIOrb";
import { Lines, useReveal } from "@/components/ui/primitives";
import { StageUI } from "./StageUI";
import type { Product } from "@/lib/content";
import type { Region } from "@/lib/regions";

const stageFor: Record<string, string> = {
  "core-hr": "manage",
  payroll: "pay",
  "ai-recruitment": "recruit",
  "mobile-app": "onboard",
  field: "track",
};

export function ProductHero({ product, region }: { product: Product; region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const { setOpen, send } = useAssistant();
  const words = product.headline.split(". ");

  return (
    <section ref={wrap} className="relative overflow-hidden px-gutter pt-36 pb-20">
      <div className="mono-label flex items-center gap-3 text-ink/50">
        <span className="text-brand-deep">{product.tag}</span>
        <span className="h-px w-8 bg-ink/20" />
        {product.name}
        {product.flagship && <span className="rounded-full bg-ember px-2 py-0.5 !text-[10px] text-white">Flagship</span>}
      </div>
      <div className="mt-8 grid items-end gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <Lines as="h1" className="display-lg" lines={words.map((w, i) => (i < words.length - 1 ? `${w}.` : w))} />
          <p data-reveal className="mt-8 max-w-xl text-xl text-ink/65">
            {product.summary}
          </p>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <a href="#demo" className="flex h-14 items-center rounded-full bg-ink px-7 text-white hover:bg-brand-deep">
              Book a demo
            </a>
            <button
              onClick={() => {
                setOpen(true);
                void send(`How would ${product.name} work for my business?`);
              }}
              className="ai-border flex h-14 items-center gap-3 rounded-full bg-paper pr-6 pl-2"
            >
              <AIOrb size={40} /> Ask how it fits your team
            </button>
          </div>
        </div>
        <div data-reveal className="rounded-[32px] bg-ink p-6 lg:p-8">
          <StageUI stage={stageFor[product.slug] ?? "manage"} region={region} />
        </div>
      </div>
    </section>
  );
}
