# Loyaltri Website 2.0 — Strategy & Experience Plan

## 1. What the current site gets wrong

Source: an audit of loyaltri.com (home, pricing, Core HR, Payroll, Recruitment and Mobile App pages).

| Problem | Evidence | Fix in 2.0 |
|---|---|---|
| Template feel | Every feature page repeats the same blocks ("Features for your business" three times per page, the same six FAQs, the same CTA band) | One design system with distinct page compositions. Each product page has its own interactive centrepiece |
| Claims without proof | "Payroll 8 times faster", "Onboard in 60 secs" vs "under 2 minutes", and "+12%/+15%" stats with no baseline. One customer is credited with two different results | No unverified numbers. Claims live in `content.ts` with a `verified` flag and show only when approved |
| Copy errors | "Loyalty Smile" vs "Loyaltri Smile", "Prodcuts used", "Enforcementt", body copy pasted under the wrong headings | Rewritten, outcome-led copy (see §6 of the brief) |
| No Field product | GEO fencing is hidden inside the mobile page | **Loyaltri Field becomes a flagship**: a homepage chapter, a nav highlight and its own page |
| No regions | UAE Labour Law and WPS appear on pages also sold to India, and there is no region switch | `/in` and `/ae` routes with localized currency, compliance, toolkit, phone prefixes and addresses |
| Weak conversion | "Start for Free" goes to a sales page, the FAQs have no answers, and pricing is a dead end | One primary CTA ("Book a demo"). The AI companion and the free tools hand off to the demo in context |
| Nothing to come back for | A blog link and a LinkedIn link | HR Toolkit (gratuity, CTC, leave salary, leave balance) plus the AI HR Companion |

## 2. Experience principle

> Don't make visitors read about how powerful Loyaltri is. Let them experience it.

Every section answers one of three verbs: **see it** (a 3D or visual story), **try it** (an interactive UI) or **use it** (a real tool). Motion is used only where it explains something. There is no global smooth-scroll hijacking, no heavy 3D backgrounds behind text, and every effect respects `prefers-reduced-motion`.

## 3. Homepage chapter map

| # | Chapter | Treatment | Why this treatment |
|---|---|---|---|
| 0 | **Navbar** | Full-width bar that condenses into a floating pill on scroll. Mega menus with Field featured. AI orb, region switch, Login and Book a demo | First impression. The orb invites curiosity without looking like a chat widget |
| 0b | **AI HR Companion** | The orb expands into a command surface, and the whole viewport edge glows with an animated Gemini-style spectrum (teal-led). Streaming answers, suggestion chips, inline calculators and action cards | "Search" becomes "ask". The glow tells the visitor the site itself is now intelligent |
| 1 | **Hero: Work in Motion** | **Three.js**: a living constellation of people (nodes) with HR events pulsing along the connections. Live event cards and dual-city clock | Shows the brand idea in 2 seconds: an organisation as a connected, moving system |
| 2 | Proof strip | Marquee of client names | Quiet trust signal, no animation burden |
| 3 | **Recruit → Onboard → Manage → Track → Pay → Grow** | **GSAP pinned scroll** (desktop only) through six stages, each with a real product UI. Keyboard-accessible step tabs. On mobile it becomes a stacked list | The signature story. Pinning is used once, deliberately |
| 4 | **Connected Workforce** | **Three.js + ScrollTrigger scrub**: four org layers (People, Teams, Approvals, Payroll) separate as you scroll, and a leave request travels through them | Explains "connected HR" visually. This is the second and last scroll-driven scene |
| 5 | **Loyaltri Field (flagship)** | Tilted live map (SVG + GSAP MotionPath): agents walking routes, check-ins, task progress and a live feed. Clicking an agent highlights their route | Field is the differentiator, so it gets the most vivid chapter |
| 6 | **Mobile Experience** | Pointer-tilt phone with four real flows: geo check-in, apply leave, payslip, scan expense | "Try it" moment. No video, the visitor operates it |
| 7 | Products index | Editorial oversized list with a hover preview that follows the cursor | Calm, typographic breathing room after the heavy chapters |
| 8 | **HR Toolkit** | Working, region-aware calculators with assumptions, effective dates and "Ask Loyaltri" hand-off | The reason to return. No sign-up |
| 9 | **Built for India & the UAE** | **Three.js dotted globe** with a Bengaluru ↔ Dubai arc and localized compliance cards | Regional credibility |
| 10 | Customer voices | Large editorial quote and outcome cards (only verified items shown) | Proof |
| 11 | Demo CTA | Localized form (phone prefix, team size) with the AI as an alternative path | Conversion |
| 12 | Footer | Giant wordmark, region switch, both HQ addresses | Memorable ending |

**3D budget:** 3 WebGL scenes (hero, layers, globe). Each is lazy-loaded with `next/dynamic` (no SSR), mounted only near the viewport, paused off-screen, with capped DPR. Scenes 5 and 6 use DOM, SVG and GSAP instead of WebGL, so the site never runs more than one heavy canvas at a time.

## 4. Visual system

- **Colour:** Brand `#694BFD` (tokens `brand`, `brand-50…900`, `brand-deep #4527C2`), Ink `#0E0C1F`, Paper `#F7F7FA`, Muted `#9A98AD`. The Gemini-like AI spectrum starts from the brand colour and appears only around the AI companion.
- **Type:** Geist for display and UI (tight tracking, very large sizes), Geist Mono for uppercase technical labels (an editorial nod to hardware spec sheets), and Instrument Serif italic for single accent words.
- **Layout:** full-bleed at every breakpoint. No max-width container. Horizontal rhythm comes from `--gutter: clamp(16px, 4vw, 72px)`, and type scales fluidly with `clamp()`.
- **Components:** pill buttons, mono tags, hairline dividers, product UI cards with real-looking data (fictional people, never real employee data).

## 5. Architecture

- Next.js 16 App Router. `src/proxy.ts` redirects `/` to `/in` or `/ae` from the cookie first, then the geo header, and stores the detected country for the in-page region suggestion.
- `src/lib/regions.ts` holds per-region currency, phone prefix, compliance, addresses, toolkit and SEO, and pages use `generateStaticParams` for both regions with `hreflang` alternates. Adding a language later means adding a segment, not a rewrite.
- `src/lib/content.ts` keeps all copy in one typed module so it can be swapped for a CMS (Sanity or Payload recommended) later.
- `src/lib/hr-rules.ts` holds versioned calculation rules with `effectiveFrom`, `source`, and `assumptions`.
- The AI companion is in `/api/assistant`: a server-side Claude call (streaming, grounded system prompt, per-IP rate limit). With no API key, a local intent engine answers from site knowledge so the experience still works.

## 6. Open items needing the Loyaltri team

1. Approved testimonials, logos (SVG) and any metrics with sources.
2. Legal review of calculator rules (UAE Decree-Law 33/2021 gratuity and leave salary; India Payment of Gratuity Act, income tax new regime FY 2025-26, PF).
3. Real product screenshots to replace the coded UI mocks where needed.
4. Confirmation of India compliance coverage (PF, ESI, PT, TDS) before it is published.
5. Analytics stack choice (PostHog or GA4 with consent) and CMS choice.
