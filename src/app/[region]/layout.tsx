import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { REGIONS, isRegion, regionConfig } from "@/lib/regions";
import { AssistantProvider } from "@/components/assistant/AssistantProvider";
import { AICompanion } from "@/components/assistant/AICompanion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RegionPrompt } from "@/components/layout/RegionPrompt";

// Every region is pre-rendered from generateStaticParams, so the shell may depend on the region param.
export const instant = false;


export function generateStaticParams() {
  return REGIONS.map((region) => ({ region }));
}

export async function generateMetadata({ params }: LayoutProps<"/[region]">): Promise<Metadata> {
  const { region } = await params;
  if (!isRegion(region)) return {};
  const r = regionConfig[region];
  return {
    title: { default: r.seo.title, template: `%s · Loyaltri ${r.short}` },
    description: r.seo.description,
    alternates: {
      canonical: `/${region}`,
      languages: { "en-IN": "/in", "en-AE": "/ae", "x-default": "/in" },
    },
    openGraph: { title: r.seo.title, description: r.seo.description, locale: r.locale.replace("-", "_") },
  };
}

export default async function RegionLayout({ children, params }: LayoutProps<"/[region]">) {
  const { region } = await params;
  if (!isRegion(region)) notFound();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Loyaltri HRMS",
    url: `https://www.loyaltri.com/${region}`,
    address: { "@type": "PostalAddress", streetAddress: regionConfig[region].hq },
  };

  return (
    <AssistantProvider region={region}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <Navbar region={region} />
      <main id="main">{children}</main>
      <Footer region={region} />
      <AICompanion />
      <RegionPrompt region={region} />
    </AssistantProvider>
  );
}
