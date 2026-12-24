import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BunnyGreeting() {
  const [paused, setPaused] = useState(false);

  return (
    <div className="bunny-greeting no-print relative shrink-0" data-testid="bunny-greeting" data-paused={paused}>
      <svg viewBox="0 0 180 140" width="144" height="112" aria-hidden="true" className="block text-primary">
        <ellipse cx="90" cy="126" rx="48" ry="5" fill="var(--primary)" opacity=".12" />
        <g className="bunny-bob" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="126" cy="104" r="12" fill="var(--card)" />
          <ellipse cx="91" cy="103" rx="31" ry="23" fill="var(--card)" />
          <g className="bunny-ear">
            <path d="M67 65C55 48 51 16 60 12C72 8 80 43 79 62" fill="var(--card)" />
            <path d="M66 51C60 34 58 22 61 20C66 18 72 38 73 52" fill="var(--blush-deep)" stroke="none" />
          </g>
          <path d="M91 62C88 41 94 10 104 13C114 16 107 48 101 66" fill="var(--card)" />
          <path d="M96 51C97 34 100 21 103 22C107 23 102 42 101 53" fill="var(--blush-deep)" stroke="none" />
          <path d="M57 75C58 56 76 51 90 54C111 55 121 69 117 86C114 102 101 108 84 105C64 104 54 92 57 75Z" fill="var(--card)" />
          <g className="bunny-eyes" fill="currentColor" stroke="none">
            <ellipse cx="74" cy="79" rx="2.2" ry="3" />
            <ellipse cx="100" cy="79" rx="2.2" ry="3" />
          </g>
          <g fill="var(--blush-deep)" stroke="none" opacity=".7">
            <ellipse cx="68" cy="88" rx="7" ry="4" />
            <ellipse cx="107" cy="88" rx="7" ry="4" />
          </g>
          <path d="m84 86 3 3 3-3Z" fill="currentColor" />
          <path d="M87 89v3m-5 0q5 5 10 0" fill="none" />
          <ellipse cx="74" cy="121" rx="12" ry="5" fill="var(--card)" />
          <ellipse cx="107" cy="121" rx="12" ry="5" fill="var(--card)" />
          <g className="bunny-flower">
            <path d="M120 113q-3-18 7-30m-5 19q-10-2-10-9 9 0 10 9" fill="none" />
            <g fill="var(--blush-deep)">
              <ellipse cx="128" cy="75" rx="4" ry="7" />
              <ellipse cx="136" cy="82" rx="7" ry="4" />
              <ellipse cx="128" cy="89" rx="4" ry="7" />
              <ellipse cx="120" cy="82" rx="7" ry="4" />
            </g>
            <circle cx="128" cy="82" r="4" fill="var(--parchment)" />
          </g>
          <path d="M109 108q5 6 12 3" fill="none" strokeWidth="4" />
        </g>
      </svg>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="bunny-motion-control absolute -right-1 bottom-0 size-8 rounded-full text-muted-foreground hover:text-primary"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? "Play bunny animation" : "Pause bunny animation"}
      >
        {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
      </Button>
    </div>
  );
}