import { clients } from "@/lib/content";

export function Clients() {
  const row = [...clients, ...clients];
  return (
    <section aria-label="Customers" className="border-y border-ink/10 py-8">
      <div className="flex items-center gap-10 px-gutter">
        <p className="mono-label hidden shrink-0 text-ink/45 md:block">
          Trusted by teams
          <br />
          across India & the UAE
        </p>
        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="marquee-track flex w-max items-center gap-14">
            {row.map((c, i) => (
              <li key={i} aria-hidden={i >= clients.length} className="text-2xl font-medium tracking-[-0.04em] whitespace-nowrap text-ink/35">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
