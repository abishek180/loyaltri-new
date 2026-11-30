"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useAssistant } from "./AssistantProvider";
import { AIOrb } from "./AIOrb";
import { parseActions, type AssistantAction, type GotoTarget } from "@/lib/assistant-knowledge";
import { ToolWidget, toolMeta } from "@/components/tools/Calculators";
import { regionConfig } from "@/lib/regions";

const suggestions = {
  ae: [
    "How does payroll work in the UAE?",
    "Calculate gratuity for an employee",
    "How can I manage attendance for 200 employees?",
    "Show me how Loyaltri Field works",
    "Which Loyaltri modules suit my business?",
    "Draft an onboarding checklist",
  ],
  in: [
    "What's my take-home on ₹18 LPA CTC?",
    "Calculate gratuity for an employee",
    "How can I manage attendance for 200 employees?",
    "Show me how Loyaltri Field works",
    "Which Loyaltri modules suit my business?",
    "Draft an onboarding checklist",
  ],
};

const gotoLabel: Record<GotoTarget, string> = {
  workflow: "Walk through the workflow",
  layers: "See the connected workforce",
  field: "Open the live Field map",
  mobile: "Try the mobile app",
  products: "Explore the products",
  toolkit: "Open the HR Toolkit",
  stories: "Read customer stories",
};

/** Very small, safe markdown: paragraphs, "- " lists and **bold**. */
function Prose({ text }: { text: string }) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const bold = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith("**") && p.endsWith("**") ? <strong key={i} className="font-medium text-white">{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>,
    );
  const flush = () => {
    if (list.length) {
      out.push(
        <ul key={`l${out.length}`} className="my-2 space-y-1.5">
          {list.map((l, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" />
              <span>{bold(l)}</span>
            </li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^\s*[-*•] /.test(line)) list.push(line.replace(/^\s*[-*•] /, ""));
    else {
      flush();
      if (line.trim()) out.push(<p key={`p${out.length}`} className="my-1.5">{bold(line.replace(/^#+\s*/, ""))}</p>);
    }
  }
  flush();
  return <>{out}</>;
}

function Actions({ actions }: { actions: AssistantAction[] }) {
  const { region, goto, openTool, bookDemo } = useAssistant();
  if (!actions.length) return null;
  return (
    <div className="mt-3 space-y-3">
      {actions.map((a, i) => {
        if (a.type === "tool" && toolMeta[a.id]) {
          return (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <div className="mono-label text-brand">Live tool</div>
                  <div className="text-white">{toolMeta[a.id].name}</div>
                </div>
                <button onClick={() => openTool(a.id)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10">
                  Open full tool ↗
                </button>
              </div>
              <ToolWidget id={a.id} region={region} dark />
            </div>
          );
        }
        if (a.type === "goto") {
          return (
            <button
              key={i}
              onClick={() => goto(a.target)}
              className="group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-white transition-colors hover:border-brand/60"
            >
              <span>{gotoLabel[a.target]}</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </button>
          );
        }
        return (
          <button
            key={i}
            onClick={bookDemo}
            className="flex w-full items-center justify-between rounded-2xl bg-brand px-4 py-3 text-left font-medium text-white transition-transform hover:scale-[1.01]"
          >
            <span>Book a 30-minute demo</span>
            <span>→</span>
          </button>
        );
      })}
    </div>
  );
}

export function AICompanion() {
  const { open, setOpen, toggle, messages, send, busy, reset, region } = useAssistant();
  const [input, setInput] = useState("");
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // Mount as soon as it opens (derived during render); unmount after the close animation.
  if (open && !mounted) setMounted(true);

  // Keyboard: ⌘K / Ctrl+K toggles, Esc closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, setOpen]);

  // Open / close choreography.
  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
      return;
    }
    document.body.style.overflow = "";
    if (!mounted) return;
    const tl = gsap.timeline({ onComplete: () => setMounted(false) });
    tl.to(panelRef.current, { y: -16, scale: 0.97, opacity: 0, duration: 0.25, ease: "power2.in" });
    tl.to(edgeRef.current, { opacity: 0, duration: 0.3 }, 0);
    lastFocus.current?.focus?.();
    return () => {
      tl.kill();
    };
  }, [open, mounted]);

  useEffect(() => {
    if (!open || !mounted) return;
    const tl = gsap.timeline();
    tl.fromTo(edgeRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" });
    tl.fromTo(
      panelRef.current,
      { y: -24, scale: 0.94, opacity: 0, filter: "blur(10px)" },
      { y: 0, scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.7, ease: "expo.out" },
      0.05,
    );
    tl.from("[data-ai-stagger]", { y: 14, opacity: 0, stagger: 0.04, duration: 0.5, ease: "expo.out" }, 0.2);
    inputRef.current?.focus();
    return () => {
      tl.kill();
    };
  }, [open, mounted]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  if (!mounted) return null;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    void send(input);
    setInput("");
  };

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Loyaltri AI HR companion">
      <div ref={edgeRef} className="pointer-events-none">
        <div className="ai-edge-glow" />
        <div className="ai-edge" />
      </div>
      <button aria-label="Close assistant" className="absolute inset-0 cursor-default bg-ink/45 backdrop-blur-[6px]" onClick={() => setOpen(false)} />

      <div
        ref={panelRef}
        className="ai-border ai-border-live absolute top-3 left-1/2 flex max-h-[calc(100dvh-24px)] w-[min(920px,calc(100vw-24px))] -translate-x-1/2 flex-col overflow-hidden rounded-[28px] bg-ink text-white/80 shadow-[0_40px_120px_-20px_rgba(105,75,253,0.45)] sm:top-6"
        style={{ transformOrigin: "50% 0%" }}
      >
        {/* aurora */}
        <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[120%] -translate-x-1/2 opacity-40 blur-3xl">
          <div className="ai-orb-static h-full w-full rounded-full" />
        </div>

        <header className="relative flex items-center justify-between gap-3 px-5 pt-5 pb-3 sm:px-7">
          <div className="flex items-center gap-3">
            <AIOrb size={34} active={busy} />
            <div>
              <div className="font-medium text-white">Loyaltri Intelligence</div>
              <div className="mono-label text-white/40">HR companion · {regionConfig[region].country}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button onClick={reset} className="rounded-full px-3 py-1.5 text-xs text-white/60 hover:bg-white/10 hover:text-white">
                New chat
              </button>
            )}
            <button onClick={() => setOpen(false)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10">
              Esc
            </button>
          </div>
        </header>

        <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-y-auto px-5 pb-4 sm:px-7">
          {messages.length === 0 ? (
            <div className="pt-6 pb-4 sm:pt-10">
              <h2 data-ai-stagger className="text-[clamp(2rem,5vw,3.6rem)] leading-[0.95] font-medium tracking-[-0.04em] text-white">
                Ask. Calculate.
                <br />
                <span className="ai-text">Get it done.</span>
              </h2>
              <p data-ai-stagger className="mt-4 max-w-lg text-white/55">
                HR rules, payroll maths, product questions or a guided demo. I&apos;ll answer and then help you finish the task.
              </p>
              <div className="mt-8 grid gap-2 sm:grid-cols-2">
                {suggestions[region].map((s) => (
                  <button
                    data-ai-stagger
                    key={s}
                    onClick={() => send(s)}
                    className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-left text-sm text-white/80 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                  >
                    <span>{s}</span>
                    <span className="text-white/30 transition-all group-hover:translate-x-0.5 group-hover:text-brand">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pt-4">
              {messages.map((m) => {
                if (m.role === "user")
                  return (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-white/10 px-4 py-2.5 text-white">{m.content}</div>
                    </div>
                  );
                const { clean, actions } = parseActions(m.content);
                return (
                  <div key={m.id} className="flex gap-3">
                    <AIOrb size={24} active={m.pending} />
                    <div className="min-w-0 flex-1 leading-relaxed">
                      {clean ? (
                        <Prose text={clean} />
                      ) : (
                        <div className="flex gap-1.5 pt-2" aria-label="Thinking">
                          {[0, 1, 2].map((i) => (
                            <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand" style={{ animationDelay: `${i * 120}ms` }} />
                          ))}
                        </div>
                      )}
                      {!m.pending && <Actions actions={actions} />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="relative border-t border-white/10 p-3 sm:p-4">
          <div className="ai-border ai-border-live flex items-end gap-2 rounded-2xl bg-ink-2 p-2 pl-4">
            <label htmlFor="ai-input" className="sr-only">
              Ask Loyaltri
            </label>
            <textarea
              id="ai-input"
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) submit(e);
              }}
              placeholder="Ask about HR, payroll or Loyaltri…"
              className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent py-2.5 text-white outline-none placeholder:text-white/35"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="grid h-11 w-11 place-items-center rounded-xl bg-white text-ink transition-opacity disabled:opacity-30"
            >
              ↑
            </button>
          </div>
          <p className="mt-2 px-1 text-[11px] text-white/35">
            AI answers can be wrong. For legal and tax matters, confirm with a professional. Never share employee personal data here.
          </p>
        </form>
      </div>
    </div>
  );
}
