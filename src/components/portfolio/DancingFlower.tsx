import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DancingFlower() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="dancing-flower no-print relative mt-6 w-fit" data-testid="dancing-flower" data-paused={paused}>
      <svg viewBox="0 0 160 160" width="136" height="136" className="block text-primary" aria-hidden="true">
        <ellipse cx="80" cy="148" rx="36" ry="4" fill="currentColor" opacity=".1" />
        <g className="flower-dance" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M80 117V58" fill="none" strokeWidth="2" />
          <g className="flower-wave" fill="var(--sage)">
            <path d="M80 94Q52 92 49 76Q73 73 80 94Z" />
            <path d="M79 94 57 82" fill="none" />
          </g>
          <path d="M80 83Q105 83 110 67Q86 66 80 83Z" fill="var(--sage)" />
          <path d="m81 82 21-10" fill="none" />
          <g transform="translate(80 46)">
            <g className="flower-petals" fill="var(--blush-deep)">
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <ellipse key={angle} cx="0" cy="-20" rx="10" ry="16" transform={`rotate(${angle})`} />
              ))}
            </g>
            <circle r="15" fill="var(--card)" />
            <path d="M-6-2v2m12-2v2m-10 5q4 5 8 0" fill="none" strokeWidth="2" />
            <circle cx="-10" cy="4" r="2.5" fill="var(--blush-deep)" stroke="none" />
            <circle cx="10" cy="4" r="2.5" fill="var(--blush-deep)" stroke="none" />
          </g>
        </g>
        <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="m58 119 6 25h32l6-25" fill="var(--blush)" />
          <rect x="54" y="112" width="52" height="9" rx="3" fill="var(--card)" />
          <path d="M80 135c-10-6-7-12-3-10l3 3 3-3c4-2 7 4-3 10Z" fill="var(--blush-deep)" />
        </g>
        <g className="flower-sparkles" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M28 52v8m-4-4h8M130 30v10m-5-5h10M123 92v6m-3-3h6" />
        </g>
      </svg>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="flower-motion-control absolute -right-3 bottom-0 size-8 rounded-full text-muted-foreground hover:text-primary"
        aria-label={paused ? "Play flower animation" : "Pause flower animation"}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
      </Button>
    </div>
  );
}