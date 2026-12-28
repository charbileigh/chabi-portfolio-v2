import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { portfolioNarrative } from "@/content/portfolio";

export function ContactOrbit() {
  const [paused, setPaused] = useState(false);
  const paperClip = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset["inView"] = String(entry?.isIntersecting ?? false);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="contact-orbit no-print" data-testid="contact-orbit" data-paused={paused}>
      <svg viewBox="0 0 200 150" role="img" aria-label="A letter opening to reveal a heart as a small satellite circles it" focusable="false">
        <defs><clipPath id={paperClip}><rect x="60" y="12" width="80" height="98" /></clipPath></defs>
        <circle cx="100" cy="72" r="46" className="contact-orbit-planet" />
        <g transform="rotate(-18 100 72)">
          <ellipse cx="100" cy="72" rx="82" ry="29" className="contact-orbit-track" />
          <g className="contact-orbit-satellite">
            <circle r="5" className="contact-orbit-dot" />
            <circle r="9" className="contact-orbit-halo" />
          </g>
        </g>
        <path d="m27 24 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8ZM171 109l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z" className="contact-orbit-spark" />
        <g className="contact-orbit-letter">
          <rect x="60" y="58" width="80" height="52" rx="5" className="contact-orbit-envelope-back" />
          <path d="m61 59 39 28 39-28Z" className="contact-orbit-flap" />
          <g clipPath={`url(#${paperClip})`}>
          <g className="contact-orbit-card">
            <rect x="69" y="46" width="62" height="53" rx="3" className="contact-orbit-paper" />
            <path d="M100 56c-7-7-16 3 0 13 16-10 7-20 0-13Z" className="contact-orbit-heart" />
            <path d="M83 77h34m-28 7h22" className="contact-orbit-fold" />
          </g>
          </g>
          <path d="M60 60 100 88 140 60v45a5 5 0 0 1-5 5H65a5 5 0 0 1-5-5Z" className="contact-orbit-envelope" />
          <path d="m62 108 26-23m50 23-26-23" className="contact-orbit-fold" />
        </g>
      </svg>
      <div className="contact-orbit-caption">
        <span>{portfolioNarrative.contactSignOff}</span>
        <Button type="button" variant="ghost" size="icon" className="contact-orbit-control size-7 rounded-full" aria-label={paused ? "Play contact animation" : "Pause contact animation"} aria-pressed={paused} onClick={() => setPaused(value => !value)}>
          {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
        </Button>
      </div>
    </div>
  );
}