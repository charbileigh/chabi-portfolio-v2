import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FooterBunny() {
  const svg = useRef<SVGSVGElement>(null);
  const burrow = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const coatId = useId();
  const earId = useId();
  const reset = () => {
    svg.current?.style.setProperty("--gaze-x", "0px");
    svg.current?.style.setProperty("--gaze-y", "0px");
  };
  useEffect(() => {
  const footer = burrow.current?.closest("section");
  if (!footer) return;
  const follow = (event: PointerEvent) => {
    const image = svg.current;
    if (!image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = image.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height * 0.6);
    const distance = Math.hypot(dx, dy);
    const scale = Math.min(1 / 35, 4 / Math.max(distance, 1));
    image.style.setProperty("--gaze-x", `${dx * scale}px`);
    image.style.setProperty("--gaze-y", `${dy * scale}px`);
  };
  footer.addEventListener("pointermove", follow);
  footer.addEventListener("pointerleave", reset);
  return () => {
    footer.removeEventListener("pointermove", follow);
    footer.removeEventListener("pointerleave", reset);
  };
  }, []);

  return (
    <div ref={burrow} className="footer-bunny-burrow no-print" data-testid="footer-bunny-burrow" data-paused={paused}>
      <span className="bunny-hole-back" aria-hidden="true" />
      <div className="bunny-peek-window">
      <svg ref={svg} className="footer-bunny" viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Bunny Burrow-inspired companion with eyes that follow your pointer" data-testid="footer-bunny">
        <defs>
          <radialGradient id={coatId} cx="38%" cy="28%" r="78%">
            <stop offset="0" stopColor="var(--card)" />
            <stop offset=".58" stopColor="var(--blush)" />
            <stop offset="1" stopColor="var(--blush-deep)" />
          </radialGradient>
          <linearGradient id={earId} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--blush)" /><stop offset="1" stopColor="var(--blush-deep)" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="205" rx="71" ry="7" fill="var(--primary)" opacity=".08" />
        <g stroke="var(--primary)" strokeWidth="1" strokeOpacity=".4" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="81" cy="64" rx="19" ry="52" transform="rotate(-12 81 64)" fill={`url(#${coatId})`} />
          <ellipse cx="141" cy="62" rx="18" ry="50" transform="rotate(14 141 62)" fill={`url(#${coatId})`} />
          <ellipse cx="81" cy="62" rx="8" ry="36" transform="rotate(-12 81 62)" fill={`url(#${earId})`} stroke="none" />
          <ellipse cx="141" cy="60" rx="8" ry="34" transform="rotate(14 141 60)" fill={`url(#${earId})`} stroke="none" />
          <ellipse cx="110" cy="171" rx="48" ry="36" fill={`url(#${coatId})`} />
          <ellipse cx="110" cy="177" rx="27" ry="27" fill="var(--card)" stroke="none" />
          <path d="M54 123C54 93 79 80 110 80S166 93 166 123C176 150 151 162 110 162S44 150 54 123Z" fill={`url(#${coatId})`} />
          <ellipse cx="69" cy="148" rx="12" ry="7" fill="var(--blush-deep)" stroke="none" opacity=".6" />
          <ellipse cx="151" cy="148" rx="12" ry="7" fill="var(--blush-deep)" stroke="none" opacity=".6" />
          <ellipse cx="87" cy="128" rx="7" ry="8" fill="var(--blush)" stroke="none" />
          <ellipse cx="133" cy="128" rx="7" ry="8" fill="var(--blush)" stroke="none" />
          <g className="bunny-pupils" fill="var(--foreground)" stroke="none">
            <ellipse cx="87" cy="128" rx="4.5" ry="5.5" /><ellipse cx="133" cy="128" rx="4.5" ry="5.5" />
            <circle cx="88.5" cy="126" r="1.5" fill="var(--card)" /><circle cx="134.5" cy="126" r="1.5" fill="var(--card)" />
          </g>
          <path d="M105 139Q110 135 115 139L110 144Z" fill="var(--primary)" />
          <path d="M110 144v4m0 0q-6 7-11 0m11 0q6 7 11 0" fill="none" strokeOpacity=".8" />
          <ellipse cx="87" cy="170" rx="13" ry="23" transform="rotate(-25 87 170)" fill={`url(#${coatId})`} />
          <ellipse cx="133" cy="170" rx="13" ry="23" transform="rotate(25 133 170)" fill={`url(#${coatId})`} />
          <ellipse cx="77" cy="191" rx="21" ry="22" transform="rotate(-20 77 191)" fill={`url(#${coatId})`} />
          <ellipse cx="143" cy="191" rx="21" ry="22" transform="rotate(20 143 191)" fill={`url(#${coatId})`} />
          <g fill="var(--blush-deep)" stroke="none">
            <ellipse cx="77" cy="198" rx="8" ry="10" /><ellipse cx="143" cy="198" rx="8" ry="10" />
            <ellipse cx="67" cy="184" rx="3" ry="4" /><ellipse cx="76" cy="180" rx="3" ry="4" /><ellipse cx="85" cy="184" rx="3" ry="4" />
            <ellipse cx="135" cy="184" rx="3" ry="4" /><ellipse cx="144" cy="180" rx="3" ry="4" /><ellipse cx="153" cy="184" rx="3" ry="4" />
          </g>
        </g>
      </svg>
      </div>
      <span className="bunny-hole-rim" aria-hidden="true" />
      <Button type="button" variant="ghost" size="icon" className="bunny-peek-control size-6 rounded-full text-muted-foreground" aria-label={paused ? "Play bunny peek animation" : "Pause bunny peek animation"} onClick={() => setPaused(value => !value)}>
        {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
      </Button>
    </div>
  );
}