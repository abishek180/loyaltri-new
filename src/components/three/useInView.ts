"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * near: element is within `margin` of the viewport (mount the scene)
 * visible: element is actually on screen (run the render loop)
 */
export function useInView<T extends Element>(margin = "400px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin });
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "0px" });
    a.observe(el);
    b.observe(el);
    return () => {
      a.disconnect();
      b.disconnect();
    };
  }, [margin]);

  return { ref, near, visible };
}

const QUERY = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
