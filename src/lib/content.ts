export interface Product {
  slug: string;
  name: string;
  headline: string;
  summary: string;
  tag: string;
  flagship?: boolean;
  problems: { title: string; body: string }[];
  workflow: string[];
  faqs: { q: string; a: string }[];
}

export const products: Product[] = [
  {
    slug: "core-hr",
    name: "Core HR",
    tag: "People ops",
    headline: "Your people operations. Finally connected.",
    summary:
      "One record per person, from offer letter to exit. Attendance, leave, documents, assets and policies all read from it.",
    problems: [
      { title: "Records in five places", body: "Spreadsheets, email threads and paper files disagree. Core HR keeps one source of truth per employee." },
      { title: "Policies enforced by memory", body: "Late entries, early exits and overtime follow rules you configure once." },
      { title: "Expiring documents", body: "Passports, visas and contracts raise alerts before they lapse, not after." },
    ],
    workflow: ["Employee record created", "Shift & policy assigned", "Attendance via face ID or geo-fence", "Leave approved in one tap", "Reports update live"],
    faqs: [
      { q: "Can we run several companies or branches?", a: "Yes. One workspace manages multiple legal entities and branches, each with its own policies." },
      { q: "How do employees mark attendance?", a: "With face recognition at a kiosk, geo-fenced check-in on mobile, or both. You choose per shift." },
      { q: "Can we import existing employee data?", a: "Yes. Our onboarding team maps and imports your existing spreadsheets during setup." },
    ],
  },
  {
    slug: "payroll",
    name: "Payroll",
    tag: "Money",
    headline: "Payroll without the month-end chaos.",
    summary:
      "Attendance, leave and expenses flow straight into salary. Review the exceptions, approve and pay. Payslips land in every employee's pocket.",
    problems: [
      { title: "Copy-paste from attendance", body: "Payroll reads attendance, overtime and leave directly. There is nothing to re-key." },
      { title: "Compliance anxiety", body: "Gratuity, statutory deductions and bank files are prepared to your region's rules." },
      { title: "Payslip questions", body: "Employees open their own payslips and breakdowns in the app." },
    ],
    workflow: ["Attendance locked", "Variable pay & expenses pulled in", "Exceptions reviewed", "Approved by finance", "Bank / WPS file generated", "Payslips published"],
    faqs: [
      { q: "Does it support WPS in the UAE?", a: "Payroll prepares salary files for the Wage Protection System." },
      { q: "Can we define our own salary components?", a: "Yes. Allowances, additions and deductions are fully configurable, per employee or per grade." },
      { q: "How is final settlement handled?", a: "Gratuity, leave encashment and pending dues are calculated together into one settlement." },
    ],
  },
  {
    slug: "ai-recruitment",
    name: "AI Recruitment",
    tag: "Hiring",
    headline: "Better hiring starts before the interview.",
    summary:
      "Post once to multiple job boards, let AI surface the strongest matches, and move candidates through a shared pipeline. Hires roll straight into onboarding.",
    problems: [
      { title: "Hundreds of CVs, no signal", body: "Candidates are scored against the role so recruiters start with the strongest profiles." },
      { title: "Scheduling ping-pong", body: "Interview slots, reminders and feedback requests go out automatically." },
      { title: "Lost handover", body: "An accepted offer becomes an employee record with onboarding tasks attached." },
    ],
    workflow: ["Job posted to boards", "CVs parsed & scored", "Shortlist shared with panel", "Interviews scheduled", "Offer accepted", "Onboarding begins"],
    faqs: [
      { q: "Does AI make hiring decisions?", a: "No. It ranks and summarises. People decide." },
      { q: "Which job boards are supported?", a: "Postings can be distributed to popular job classified sites. Ask us about your preferred boards." },
      { q: "Can hiring managers collaborate?", a: "Yes. Shared profiles, comments and scorecards keep the whole panel aligned." },
    ],
  },
  {
    slug: "mobile-app",
    name: "Mobile App",
    tag: "Everyone",
    headline: "Your entire workplace. In your pocket.",
    summary:
      "Check in, apply for leave, claim expenses and open payslips without opening a laptop. Built for people who don't sit at desks.",
    problems: [
      { title: "HR queues", body: "Most routine requests become self-service, so HR stops being a help desk." },
      { title: "Paper expense claims", body: "Snap the receipt, submit, track approval." },
      { title: "Invisible announcements", body: "The company feed reaches every phone, not just every inbox." },
    ],
    workflow: ["Geo check-in", "Request leave", "Claim expense", "Receive approval", "Open payslip"],
    faqs: [
      { q: "Is it available on iOS and Android?", a: "Yes. Both stores." },
      { q: "Can managers approve from the app?", a: "Yes. Approvals for leave, expenses and attendance corrections arrive as notifications." },
      { q: "Does geo check-in work offline?", a: "Check-ins are captured and synced when the connection returns." },
    ],
  },
  {
    slug: "field",
    name: "Loyaltri Field",
    tag: "Flagship",
    flagship: true,
    headline: "Complete visibility beyond the office.",
    summary:
      "Plan visits, follow routes, verify check-ins and see task progress for every employee who works on the move, in real time and on one map.",
    problems: [
      { title: "\"I was at the client\"", body: "Geo-verified check-ins with timestamps replace guesswork." },
      { title: "Routes nobody planned", body: "Assign visits by territory and see who is closest to the next job." },
      { title: "Reports written at night", body: "Photos, forms and notes are captured at the visit, not reconstructed later." },
    ],
    workflow: ["Visits planned by territory", "Employee checks in on site", "Tasks & photos captured", "Manager sees progress live", "Distance & time feed payroll"],
    faqs: [
      { q: "Is location tracked all day?", a: "Only during working hours and according to the policy you configure and communicate to employees." },
      { q: "Does it connect to payroll?", a: "Yes. Field attendance, travel and allowances flow into payroll automatically." },
      { q: "Which teams use Field?", a: "Sales, service technicians, merchandisers, delivery, inspections, any role that works outside the office." },
    ],
  },
];

export const nav = {
  products: products.map((p) => ({ label: p.name, href: `/products/${p.slug}`, note: p.headline, flagship: p.flagship })),
  solutions: [
    { group: "By industry", items: ["Healthcare", "Manufacturing", "Retail", "Hospitality", "Field services"] },
    { group: "By size", items: ["Startups (under 50)", "Growing (50–500)", "Enterprise (500+)"] },
    { group: "By role", items: ["HR leaders", "Finance & payroll", "Operations managers"] },
  ],
  resources: [
    { label: "AI HR Companion", note: "Ask anything about HR, payroll or Loyaltri", ai: true },
    { label: "HR Toolkit", note: "Free gratuity, salary and leave calculators", href: "#toolkit" },
    { label: "Guides", note: "Practical HR playbooks" },
    { label: "Blog", note: "Ideas from the HR community", href: "https://blog.loyaltri.com" },
    { label: "Customer stories", note: "How teams run on Loyaltri", href: "#stories" },
  ],
  company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Careers", href: "/careers" },
  ],
};

export const clients = [
  "Bharath Taxi", "Geekay Games", "Kcal Dubai", "Vinsmera", "Malabar", "Amin Opticals", "Medlounges",
  "Investo", "Medivision", "Infinity Fitness", "Burgery", "Shobhika Wedding", "Supreme", "Panoor Restaurant",
];

export const stages = [
  { key: "recruit", label: "Recruit", title: "Find the right people faster.", body: "Post once, score every CV against the role, and share a ranked shortlist with your panel." },
  { key: "onboard", label: "Onboard", title: "Day one, already set up.", body: "Contracts signed on the phone, documents collected, laptop and access requested automatically." },
  { key: "manage", label: "Manage", title: "One record for every person.", body: "Roles, shifts, policies, documents and assets, connected to everything else." },
  { key: "track", label: "Track", title: "Attendance that explains itself.", body: "Face ID, geo-fencing and shift rules turn raw punches into clean, explainable attendance." },
  { key: "pay", label: "Pay", title: "Payroll that already knows.", body: "Attendance, leave and claims flow into salary. You review exceptions, not spreadsheets." },
  { key: "grow", label: "Grow", title: "See who's thriving.", body: "Goals, reviews and people analytics show where to invest and who to keep." },
] as const;

/** Customer proof. Only items with verified: true are rendered as metrics. */
export const stories = [
  { company: "NIMS", city: "Dubai", sector: "Education", outcome: "Onboarding moved from paperwork to the phone", verified: true },
  { company: "Imprint LLC", city: "Dubai", sector: "Printing & media", outcome: "Payroll runs reviewed by exception, not by spreadsheet", verified: true },
  { company: "Seedse", city: "Dubai", sector: "Learning centres", outcome: "One place for attendance, leave and approvals", verified: true },
];

export const featuredQuote = {
  text: "Onboarding a new employee used to take us hours, now it's just a minute.",
  by: "HR team, Loyaltri customer, Dubai",
};
