import { products } from "./content";
import { regionConfig, type Region } from "./regions";
import { indiaGratuityRule, indiaTakeHomeRule, uaeGratuityRule, uaeLeaveSalaryRule } from "./hr-rules";

export type ToolId = "ae-gratuity" | "ae-leave-salary" | "in-ctc" | "in-gratuity" | "leave-balance";
export type GotoTarget = "workflow" | "layers" | "field" | "mobile" | "products" | "toolkit" | "stories";

export type AssistantAction =
  | { type: "tool"; id: ToolId }
  | { type: "goto"; target: GotoTarget }
  | { type: "demo" };

export const ACTION_RE = /<<action:(tool|goto|demo)(?::([a-z-]+))?>>/g;

export function parseActions(text: string): { clean: string; actions: AssistantAction[] } {
  const actions: AssistantAction[] = [];
  const clean = text
    .replace(ACTION_RE, (_m, kind: string, arg?: string) => {
      if (kind === "demo") actions.push({ type: "demo" });
      else if (kind === "tool" && arg) actions.push({ type: "tool", id: arg as ToolId });
      else if (kind === "goto" && arg) actions.push({ type: "goto", target: arg as GotoTarget });
      return "";
    })
    // hide a partially streamed tag at the end
    .replace(/<<[^>]*$/, "")
    .trim();
  return { clean, actions };
}

export function buildSystemPrompt(region: Region) {
  const r = regionConfig[region];
  const productLines = products
    .map((p) => `- ${p.name}: ${p.headline} ${p.summary} Typical flow: ${p.workflow.join(" → ")}.`)
    .join("\n");
  const rules = [uaeGratuityRule, uaeLeaveSalaryRule, indiaGratuityRule, indiaTakeHomeRule]
    .map((x) => `- ${x.id} (source: ${x.source}, effective ${x.effectiveFrom}): ${x.assumptions.join(" ")}`)
    .join("\n");

  return `You are Loyaltri, the AI HR companion on the Loyaltri HRMS website. The visitor is browsing the ${r.country} site (currency ${r.currency}).

Voice: warm, direct and brief. 2–5 short sentences or a tight list. No marketing superlatives and no invented statistics, prices or customer names.

What you know about Loyaltri:
${productLines}
Regional focus for ${r.country}: ${r.compliance.map((c) => `${c.title} (${c.body})`).join("; ")}.
Pricing is custom; never quote prices. Invite the visitor to book a demo instead.

Calculation rules used by the site's free HR Toolkit:
${rules}

Rules:
- For legal or regulatory questions, give the general rule, name the source (e.g. "UAE Decree-Law 33/2021, Art. 51"), and say that the visitor should confirm specifics with a professional. If you are not sure, say so plainly.
- Never claim access to anyone's real employee data. Demos are simulated.
- You may draft simple documents (HR policy outline, onboarding checklist) in short markdown lists.
- Guide the visitor to a next step. End your reply with zero to two action tags on their own line, chosen only from:
  <<action:tool:ae-gratuity>> <<action:tool:ae-leave-salary>> <<action:tool:in-ctc>> <<action:tool:in-gratuity>> <<action:tool:leave-balance>>
  <<action:goto:workflow>> <<action:goto:layers>> <<action:goto:field>> <<action:goto:mobile>> <<action:goto:products>> <<action:goto:toolkit>>
  <<action:demo>>
  Use a tool tag when the visitor wants a calculation (pick the one matching their country). Use demo only when they show buying intent or ask about pricing or setup.`;
}

/** Deterministic fallback used when no model is configured or the API fails. */
export function localAnswer(input: string, region: Region): string {
  const q = input.toLowerCase();
  const r = regionConfig[region];
  const has = (...w: string[]) => w.some((x) => q.includes(x));

  if (has("gratuity", "end of service", "end-of-service", "eosb")) {
    const uae = has("uae", "dubai", "emirates", "aed") || (region === "ae" && !has("india"));
    return uae
      ? `In the UAE, end-of-service gratuity is 21 days of basic wage per year for the first five years and 30 days per year after that, capped at two years' wage (Decree-Law 33/2021, Art. 51). Enter the numbers below to get an estimate.\n<<action:tool:ae-gratuity>>`
      : `In India, gratuity is 15 days of last drawn basic + DA per completed year (÷26 working days) after five years of service, up to ₹20 lakh (Payment of Gratuity Act, 1972). Try it below.\n<<action:tool:in-gratuity>>`;
  }
  if (has("take home", "take-home", "ctc", "in-hand", "net salary")) {
    return `I'll break your CTC into monthly take-home under the new tax regime (FY 2025-26), with PF, professional tax and TDS shown separately.\n<<action:tool:in-ctc>>`;
  }
  if (has("leave salary", "leave encash")) {
    return `UAE leave salary is paid at basic + housing for leave taken, and at basic only when unused leave is encashed at exit (Art. 29). Here's the calculator.\n<<action:tool:ae-leave-salary>>`;
  }
  if (has("leave balance", "how many leave", "leaves left")) {
    return `Leave usually accrues monthly. Enter your annual entitlement, months worked, leave taken and carry-forward.\n<<action:tool:leave-balance>>`;
  }
  if (has("field", "route", "visit", "sales team", "technician", "on the move")) {
    return `Loyaltri Field gives managers one live map of everyone working outside the office: planned visits, geo-verified check-ins, task progress and travel that flows into payroll. I'll take you to the live simulation.\n<<action:goto:field>>`;
  }
  if (has("payroll") && has("uae", "dubai", "wps")) {
    return `UAE payroll in Loyaltri pulls attendance, leave and claims into salary, calculates gratuity accruals, and prepares WPS salary files. You review exceptions, approve, and payslips reach the app. Want to see the flow?\n<<action:goto:workflow>>\n<<action:demo>>`;
  }
  if (has("attendance", "200 employees", "shift", "check-in", "check in")) {
    return `For a team of that size, most companies combine face-ID kiosks at sites with geo-fenced mobile check-in for people on the move. Shift rules then flag late entries, early exits and overtime automatically, and attendance locks straight into payroll.\n<<action:goto:mobile>>`;
  }
  if (has("onboarding checklist", "checklist")) {
    return `Here's a starter onboarding checklist:\n- Before day one: offer signed, documents collected, ID & visa checks, laptop and access requested\n- Day one: welcome, policies acknowledged, shift assigned, app installed\n- Week one: buddy assigned, role goals set, first check-in with manager\n- Day 30/60/90: probation review and feedback\nLoyaltri automates these as tasks the moment an offer is accepted.\n<<action:goto:workflow>>`;
  }
  if (has("policy")) {
    return `A solid HR policy draft covers purpose, scope, eligibility, the rule itself, how requests are made and approved, exceptions and the effective date. Tell me the topic (leave, remote work, expenses…) and I'll outline it.`;
  }
  if (has("price", "pricing", "cost", "demo", "quote")) {
    return `Pricing depends on team size and the modules you choose, so we tailor it. A 30-minute demo shows Loyaltri on your own workflows.\n<<action:demo>>`;
  }
  if (has("module", "suitable", "which", "recommend", "my business")) {
    return `Most teams start with Core HR + Payroll. Add the Mobile App if people work in shifts, Loyaltri Field if they work on the move, and AI Recruitment if you hire every month. How many people do you have, and do they work on site, in the field, or at desks?\n<<action:goto:products>>`;
  }
  if (has("recruit", "hiring", "hire", "cv", "resume")) {
    return `AI Recruitment posts your role to multiple boards, scores each CV against the job, and hands your panel a ranked shortlist. People still decide. Accepted offers become employee records with onboarding tasks attached.\n<<action:goto:workflow>>`;
  }
  if (has("mobile", "app", "phone")) {
    return `The Loyaltri app lets employees check in, request leave, claim expenses and open payslips. Try it yourself on the phone on this page.\n<<action:goto:mobile>>`;
  }
  return `I can explain HR and payroll rules for ${r.country}, run gratuity and salary calculations, recommend modules, or show you Loyaltri in action. What would you like to do?\n<<action:goto:toolkit>>`;
}
