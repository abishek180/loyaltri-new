"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { Region } from "@/lib/regions";
import type { GotoTarget, ToolId } from "@/lib/assistant-knowledge";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
}

interface AssistantState {
  region: Region;
  open: boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;
  messages: ChatMessage[];
  busy: boolean;
  send: (text: string) => Promise<void>;
  reset: () => void;
  goto: (target: GotoTarget) => void;
  openTool: (id: ToolId) => void;
  bookDemo: () => void;
}

const Ctx = createContext<AssistantState | null>(null);

export const TOOL_EVENT = "loyaltri:tool";

let idSeq = 0;
const uid = () => `m${Date.now().toString(36)}${(idSeq++).toString(36)}`;

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export function AssistantProvider({ region, children }: { region: Region; children: React.ReactNode }) {
  const [open, setOpenState] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const setOpen = useCallback((v: boolean) => {
    setOpenState(v);
    document.documentElement.toggleAttribute("data-ai-open", v);
  }, []);
  const toggle = useCallback(() => setOpen(!document.documentElement.hasAttribute("data-ai-open")), [setOpen]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || busy) return;
      const user: ChatMessage = { id: uid(), role: "user", content };
      const reply: ChatMessage = { id: uid(), role: "assistant", content: "", pending: true };
      const history = [...messages, user];
      setMessages([...history, reply]);
      setBusy(true);
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ region, messages: history.map(({ role, content }) => ({ role, content })) }),
          signal: ac.signal,
        });
        if (!res.body) throw new Error("No stream");
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let acc = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          setMessages((ms) => ms.map((m) => (m.id === reply.id ? { ...m, content: acc } : m)));
        }
        setMessages((ms) => ms.map((m) => (m.id === reply.id ? { ...m, pending: false } : m)));
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setMessages((ms) =>
          ms.map((m) =>
            m.id === reply.id
              ? { ...m, pending: false, content: "I lost the connection for a moment. Could you ask that again?" }
              : m,
          ),
        );
      } finally {
        setBusy(false);
      }
    },
    [busy, messages, region],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
  }, []);

  const goto = useCallback(
    (target: GotoTarget) => {
      setOpen(false);
      setTimeout(() => scrollToId(target), 280);
    },
    [setOpen],
  );

  const openTool = useCallback(
    (id: ToolId) => {
      setOpen(false);
      window.dispatchEvent(new CustomEvent(TOOL_EVENT, { detail: id }));
      setTimeout(() => scrollToId("toolkit"), 280);
    },
    [setOpen],
  );

  const bookDemo = useCallback(() => {
    setOpen(false);
    setTimeout(() => scrollToId("demo"), 280);
  }, [setOpen]);

  const value = useMemo(
    () => ({ region, open, setOpen, toggle, messages, busy, send, reset, goto, openTool, bookDemo }),
    [region, open, setOpen, toggle, messages, busy, send, reset, goto, openTool, bookDemo],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAssistant() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAssistant must be used inside AssistantProvider");
  return v;
}
