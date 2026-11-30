import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { REGIONS, isRegion, regionConfig } from "@/lib/regions";
import { DemoCTA } from "@/components/sections/DemoCTA";

// Every region is pre-rendered from generateStaticParams, so the shell may depend on the region param.
export const instant = false;

const pages = {
  about: {
    title: "About",
    lead: "Made by HR, for HR.",
    body: "Loyaltri started with HR people who were tired of stitching spreadsheets, paper forms and payroll files together. Today we build one connected system for companies across India and the UAE, especially the ones whose people are rarely at a desk.",
  },
  contact: {
    title: "Contact",
    lead: "Talk to a human.",
    body: "Questions about the product, pricing or support. Write to support@loyaltri.com, visit one of our offices, or book a demo below.",
  },
  careers: {
    title: "Careers",
    lead: "Build HR software people actually like.",
    body: "We're a small team in Dubai and Bengaluru. Open roles are posted here and on LinkedIn. If you don't see one that fits, write to us anyway.",
  },
} as const;

type Slug = keyof typeof pages;

export function generateStaticParams() {
  return REGIONS.flatMap((region) => (Object.keys(pages) as Slug[]).map((page) => ({ region, page })));
}

export async function generateMetadata({ params }: PageProps<"/[region]/[page]">): Promise<Metadata> {
  const { page } = await params;
  const p = pages[page as Slug];
  return p ? { title: p.title, description: p.body } : {};
}

export default async function CompanyPage({ params }: PageProps<"/[region]/[page]">) {
  const { region, page } = await params;
  const p = pages[page as Slug];
  if (!p || !isRegion(region)) notFound();

  return (
    <>
      <section className="px-gutter pt-40 pb-24">
        <div className="mono-label text-ink/50">{p.title}</div>
        <h1 className="display-xl mt-6 max-w-[14ch]">{p.lead}</h1>
        <p className="mt-10 max-w-2xl text-xl text-ink/65">{p.body}</p>
        <div className="mt-16 grid gap-3 md:grid-cols-2">
          {(["ae", "in"] as const).map((r) => (
            <div key={r} className="rounded-[28px] border border-ink/10 bg-white p-8">
              <div className="mono-label text-brand-deep">HQ · {regionConfig[r].country}</div>
              <div className="mt-3 text-3xl font-medium tracking-tight">{regionConfig[r].city}</div>
              <p className="mt-2 text-ink/60">{regionConfig[r].hq}</p>
            </div>
          ))}
        </div>
      </section>
      <DemoCTA region={region} />
    </>
  );
}
