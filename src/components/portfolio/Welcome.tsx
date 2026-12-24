import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/portfolio";
import { ColourModeSwitch } from "./ColourMode";

const WelcomeContext = createContext<ReturnType<typeof useWelcomeState> | null>(null);

function useWelcomeState(initialOpen: boolean) {
  // Render the intro on the server too: never flash the portfolio before hydration.
  const [open, setOpen] = useState(initialOpen);
  const [replay, setReplay] = useState(false);
  const show = useCallback(() => {
    setReplay(true);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { open, replay, show, close };
}

export function WelcomeProvider({ children, initialOpen = true }: { children: ReactNode; initialOpen?: boolean }) {
  const welcome = useWelcomeState(initialOpen);
  return <WelcomeContext.Provider value={welcome}>{children}</WelcomeContext.Provider>;
}

export function useWelcome() {
  const welcome = useContext(WelcomeContext);
  if (!welcome) throw new Error("useWelcome requires WelcomeProvider");
  return welcome;
}

export function Welcome({ open, replay, onClose }: { open: boolean; replay: boolean; onClose: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (exitTimer.current !== null) return;
    setLeaving(true);
    exitTimer.current = setTimeout(() => {
      exitTimer.current = null;
      setLeaving(false);
      onClose();
    }, 200);
  }, [onClose]);

  useEffect(() => () => {
    if (exitTimer.current !== null) clearTimeout(exitTimer.current);
  }, []);

  useEffect(() => {
    if (!open) return;
    buttonRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (e.target instanceof Element && e.target.closest("[data-radix-popper-content-wrapper]"))) return;
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    const timer = replay ? undefined : window.setTimeout(dismiss, 1800);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      if (timer) window.clearTimeout(timer);
    };
  }, [open, replay, dismiss]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-name"
      className={`no-print welcome-screen fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-background paper-glow ${leaving ? "welcome-leaving" : ""}`}
    >
      <div className="absolute right-6 top-6"><ColourModeSwitch /></div>
      <div className="flex w-full max-w-3xl flex-col items-center px-6 py-8 text-center">
        <p className="eyebrow welcome-rise" style={{ "--rise-delay": "0.1s" } as React.CSSProperties}>
          Welcome to my portfolio
        </p>
        <div className="welcome-flower relative my-6 h-[160px] w-[160px] shrink-0" aria-hidden="true">
          <div className="welcome-hearts pointer-events-none absolute inset-0">
            {Array.from({ length: 8 }, (_, i) => <Heart key={i} className="welcome-heart" />)}
          </div>
        <svg viewBox="0 0 112 118" width="160" height="160" className="welcome-flower-sway">
          <defs>
            <g id="welcome-petal">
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
                <use key={r} href="#welcome-petal" transform={`rotate(${r})`} />
              ))}
              <circle r="6" fill="var(--welcome-pollen)" stroke="var(--primary)" strokeWidth=".8" />
            </g>
          </g>
        </svg>
        </div>
        <h2 id="welcome-name" className="welcome-name text-4xl sm:text-6xl welcome-rise">
          {profile.firstName} <em className="text-primary">{profile.rest}</em>
        </h2>
        <p className="mt-3 text-muted-foreground welcome-rise" style={{ "--rise-delay": "0.2s" } as React.CSSProperties}>
          You can call me {profile.nickname}.
        </p>
        <Button
          ref={buttonRef}
          type="button"
          onClick={dismiss}
          variant="petal"
          size="lg"
          className="welcome-rise mt-8 rounded-full"
          style={{ "--rise-delay": "0.25s" } as React.CSSProperties}
        >
          Enter portfolio <ArrowDown className="size-4" />
        </Button>
      </div>
    </div>
  );
}
