import { notFound } from "next/navigation";
import { isRegion } from "@/lib/regions";
import { Hero } from "@/components/sections/Hero";
import { Clients } from "@/components/sections/Clients";
import { WorkInMotion } from "@/components/sections/WorkInMotion";
import { DayOne } from "@/components/sections/DayOne";
import { ConnectedWorkforce } from "@/components/sections/ConnectedWorkforce";
import { FieldOps } from "@/components/sections/FieldOps";
import { MobileExperience } from "@/components/sections/MobileExperience";
import { ProductBento } from "@/components/sections/ProductBento";
import { AISection } from "@/components/sections/AISection";
import { Toolkit } from "@/components/sections/Toolkit";
import { RegionReach } from "@/components/sections/RegionReach";
import { Stories } from "@/components/sections/Stories";
import { DemoCTA } from "@/components/sections/DemoCTA";

// Every region is pre-rendered from generateStaticParams, so the shell may depend on the region param.
export const instant = false;

export default async function Home({ params }: PageProps<"/[region]">) {
  const { region } = await params;
  if (!isRegion(region)) notFound();

  return (
    <>
      <Hero region={region} />
      <Clients />
      <WorkInMotion region={region} />
      <DayOne region={region} />
      <ConnectedWorkforce region={region} />
      <FieldOps region={region} />
      <MobileExperience region={region} />
      <ProductBento region={region} />
      <RegionReach region={region} />
      <AISection region={region} />
      <Toolkit region={region} />
      <Stories />
      <DemoCTA region={region} />
    </>
  );
}
