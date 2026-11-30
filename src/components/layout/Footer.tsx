import Link from "next/link";
import { LogoMark } from "./Logo";
import { RegionSwitch } from "./RegionSwitch";
import { FooterWordmark } from "./FooterWordmark";
import { nav, products } from "@/lib/content";
import { regionConfig, type Region } from "@/lib/regions";

export function Footer({ region }: { region: Region }) {
  const base = `/${region}`;
  const cols = [
    { title: "Products", links: products.map((p) => ({ label: p.name, href: `${base}/products/${p.slug}` })) },
    { title: "Resources", links: nav.resources.map((r) => ({ label: r.label, href: r.href?.startsWith("#") ? `${base}${r.href}` : (r.href ?? "#") })) },
    { title: "Company", links: nav.company.map((c) => ({ label: c.label, href: `${base}${c.href}` })) },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "https://www.loyaltri.com/privacy-policy" },
        { label: "Terms of Service", href: "https://www.loyaltri.com/terms-of-service" },
      ],
    },
  ];

  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-ink text-white">
      <div className="px-gutter pt-24 pb-10">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <LogoMark className="h-10 w-10 text-white" />
            <p className="mt-6 max-w-sm text-2xl leading-tight tracking-tight text-white/85">
              HR software for companies whose people are always in motion.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <RegionSwitch region={region} dark up />
              <span className="text-sm text-white/45">You&apos;re viewing the {regionConfig[region].country} site</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <div className="mono-label text-white/40">{c.title}</div>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="text-white/70 transition-colors hover:text-brand">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 grid gap-6 border-t border-white/10 pt-8 text-sm text-white/50 md:grid-cols-3">
          {(["ae", "in"] as const).map((r) => (
            <div key={r}>
              <div className="mono-label mb-2 text-white/35">HQ {regionConfig[r].short} · {regionConfig[r].city}</div>
              {regionConfig[r].hq}
            </div>
          ))}
          <div className="md:text-right">
            <a href="mailto:support@loyaltri.com" className="text-white/80 hover:text-brand">
              support@loyaltri.com
            </a>
            <p className="mt-2">
              © 2026 Loyaltri. Owned and operated by TechnoAlliance Software Pvt Ltd.
            </p>
          </div>
        </div>
      </div>
      <FooterWordmark />
    </footer>
  );
}
