import { useId } from "react";
import { Heart } from "lucide-react";

export function IntroFlower({ className = "" }: { className?: string }) {
  const petalId = useId();
  return (
<div className={`intro-flower welcome-flower relative h-[160px] w-[160px] shrink-0 ${className}`} aria-hidden="true">
          <div className="welcome-hearts pointer-events-none absolute inset-0">
            {Array.from({ length: 8 }, (_, i) => <Heart key={i} className="welcome-heart" />)}
          </div>
        <svg viewBox="0 0 112 118" width="160" height="160" className="welcome-flower-sway">
          <defs>
            <g id={petalId}>
              <path
                d="M-1-4C-5-9-10-18-10-25Q-10-32-6-30Q-4-34-1-31Q1-35 4-31Q8-33 9-27C11-20 5-9 1-4Z"
                fill="var(--blush-deep)"
                stroke="var(--primary)"
                strokeWidth=".9"
              />
              <path d="M-1-5Q-5-17-6-27M0-5Q-1-18 0-29M1-6Q6-19 6-25" fill="none" stroke="var(--primary)" strokeWidth=".55" />
            </g>
          </defs>
          <path className="welcome-stem" d="M43 112C44 99 69 78 60 40" fill="none" stroke="var(--sage-foreground)" strokeWidth="1.7" pathLength={1} />
          <g className="welcome-leaves" fill="var(--sage)" stroke="var(--sage-foreground)" strokeWidth=".9">
            <path d="M53 92Q39 87 33 73Q49 76 53 92Z" />
            <path d="M61 72Q72 63 82 62Q75 73 61 74Z" />
            <path d="m36 76 16 14m12-18 15-8" fill="none" />
          </g>
          <g transform="translate(59 39) rotate(12)">
            <g className="welcome-corolla">
              {[0, 92, 181, 271, 46, 138, 224, 317].map((r) => (
                <use key={r} href={`#${petalId}`} transform={`rotate(${r})`} />
              ))}
              <circle r="6" fill="var(--welcome-pollen)" stroke="var(--primary)" strokeWidth=".8" />
            </g>
          </g>
        </svg>
        </div>
  );
}
