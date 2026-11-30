"use client";

import { featuredQuote, stories } from "@/lib/content";
import { Eyebrow, Lines, useReveal } from "@/components/ui/primitives";

export function Stories() {
  const wrap = useReveal<HTMLElement>();
  return (
    <section ref={wrap} id="stories" className="relative overflow-hidden bg-brand py-28 text-white lg:py-36" aria-labelledby="stories-title">
      <div className="px-gutter">
        <Eyebrow index="08">Customer voices</Eyebrow>
        <figure className="mt-10">
          <span aria-hidden className="block text-[clamp(6rem,14vw,14rem)] leading-[0.5] font-extrabold text-white/40">
            &ldquo;
          </span>
          <blockquote>
            <Lines
              as="h2"
              className="mt-4 max-w-[20ch] text-[clamp(2rem,4.2vw,4.6rem)] leading-[0.98] font-medium tracking-[-0.04em]"
              lines={featuredQuote.text.split(/(?<=,)\s/)}
            />
          </blockquote>
          <figcaption data-reveal className="mono-label mt-8 text-white/75">
            {featuredQuote.by}
          </figcaption>
        </figure>

        <div className="mt-20 grid gap-3 md:grid-cols-3">
          {stories
            .filter((s) => s.verified)
            .map((s, i) => (
              <article key={s.company} data-reveal data-delay={String(i * 0.08)} className="flex min-h-[260px] flex-col justify-between rounded-[28px] border border-white/25 bg-white/10 p-7 transition-colors hover:bg-white hover:text-ink [&:hover_.mono-label]:text-ink/50 [&:hover_p]:text-ink/60">
                <div className="mono-label text-white/70">
                  {s.sector} · {s.city}
                </div>
                <div>
                  <div className="text-4xl font-medium tracking-[-0.04em]">{s.company}</div>
                  <p className="mt-2 text-lg text-white/85">{s.outcome}</p>
                </div>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}
