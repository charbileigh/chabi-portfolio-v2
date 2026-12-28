import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IntroFlower } from "./IntroFlower";

export function FlowerHearts({ className = "" }: { className?: string }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`flower-hearts no-print relative h-[160px] w-[160px] shrink-0 ${className}`} data-testid="flower-hearts" data-paused={paused}>
      <IntroFlower />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="flower-hearts-motion-control absolute right-0 bottom-0 size-8 rounded-full text-muted-foreground hover:text-primary"
        aria-label={paused ? "Play flower and hearts animation" : "Pause flower and hearts animation"}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
      </Button>
    </div>
  );
}
