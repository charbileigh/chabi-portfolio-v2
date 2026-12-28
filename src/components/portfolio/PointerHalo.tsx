import { useEffect, useRef } from "react";

/** Decorative only: keep the native pointer and every click target intact. */
export function PointerHalo() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const halo = ref.current;
    if (!halo) return;
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const hide = () => { halo.dataset["visible"] = "false"; };
    const move = (event: PointerEvent) => {
      if (!preference.matches || event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        halo.style.setProperty("--pointer-x", `${event.clientX}px`);
        halo.style.setProperty("--pointer-y", `${event.clientY}px`);
        halo.dataset["visible"] = "true";
        halo.dataset["interactive"] = String(event.target instanceof Element && !!event.target.closest("a, button, input, textarea, select, summary, [role='button']"));
      });
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) hide(); };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", hide, { passive: true });
    preference.addEventListener("change", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", hide);
      preference.removeEventListener("change", hide);
    };
  }, []);
  return <div ref={ref} className="pointer-halo no-print" data-testid="pointer-halo" aria-hidden="true"><span /></div>;
}