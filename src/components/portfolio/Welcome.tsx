import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/content/portfolio";
import { ColourModeSwitch } from "./ColourMode";
import { IntroFlower } from "./IntroFlower";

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
        <IntroFlower className="my-6" />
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
