import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products } from "@/lib/content";
import { REGIONS, isRegion, regionConfig } from "@/lib/regions";
import { DemoCTA } from "@/components/sections/DemoCTA";
import { ProductHero } from "@/components/sections/ProductHero";

// Every region is pre-rendered from generateStaticParams, so the shell may depend on the region param.
export const instant = false;


export function generateStaticParams() {
  return REGIONS.flatMap((region) => products.map((p) => ({ region, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[region]/products/[slug]">): Promise<Metadata> {
  const { region, slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p || !isRegion(region)) return {};
  return {
    title: `${p.name} — ${p.headline}`,
    description: p.summary,
    alternates: {
      canonical: `/${region}/products/${slug}`,
      languages: { "en-IN": `/in/products/${slug}`, "en-AE": `/ae/products/${slug}` },
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/[region]/products/[slug]">) {
  const { region, slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p || !isRegion(region)) notFound();

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <ProductHero product={p} region={region} />

      <section className="px-gutter py-24">
        <div className="mono-label text-ink/50">Problems it removes</div>
        <div className="mt-8 grid gap-px overflow-hidden rounded-[28px] bg-ink/10 md:grid-cols-3">
          {p.problems.map((x, i) => (
            <div key={x.title} className="bg-paper p-8">
              <div className="mono-label text-brand-deep">0{i + 1}</div>
              <h3 className="mt-4 text-2xl font-medium tracking-tight">{x.title}</h3>
              <p className="mt-2 text-ink/60">{x.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section data-theme="dark" className="bg-ink px-gutter py-24 text-white">
        <div className="mono-label text-white/50">How it flows</div>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
          {p.workflow.map((w, i) => (
            <li key={w} className="relative border-t border-white/15 pt-6">
              <span className="absolute -top-[7px] left-0 h-3 w-3 rounded-full bg-brand" />
              <div className="mono-label text-brand">Step {i + 1}</div>
              <div className="mt-2 text-xl tracking-tight">{w}</div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-10 px-gutter py-24 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="display-md">Questions, answered.</h2>
        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {p.faqs.map((f) => (
            <details key={f.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xl font-medium tracking-tight">
                {f.q}
                <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-ink/60">{f.a}</p>
            </details>
          ))}
          <p className="py-6 text-sm text-ink/50">Pricing for {regionConfig[region].country} is tailored to your team size and modules. Book a demo for a quote.</p>
        </div>
      </section>

      <DemoCTA region={region} />
    </>
  );
}
