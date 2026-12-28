import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";
import { useWelcome } from "./Welcome";

export function WelcomeCookieConsent() {
  const { open } = useWelcome();
  return <CookieConsent deferred={open} />;
}

export function CookieConsent({ deferred = false }: { deferred?: boolean }) {
  const policy = useRouterState({ select: state => state.location.pathname === "/privacy" });
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [privacySignal, setPrivacySignal] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      setAnalytics(readChoice("analytics") === "granted");
      setPrivacySignal((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
      void needsAnswer(["analytics"]).then(required => { if (active) setOpen(required); });
    };
    refresh();
    const unsubscribe = onConsentChange(refresh);
    return () => { active = false; unsubscribe(); };
  }, []);
  const visible = open && !deferred;
  useEffect(() => {
    if (!visible || policy) return;
    const content = document.getElementById("portfolio-app");
    const previous = content?.inert ?? false;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (content) content.inert = true;
    return () => { if (content) content.inert = previous; document.body.style.overflow = previousOverflow; };
  }, [visible, policy]);
  useEffect(() => {
    if (!visible || !policy || !panel.current) return;
    const observer = new ResizeObserver(() => {
      document.body.style.paddingBottom = `${panel.current?.getBoundingClientRect().height ?? 0}px`;
    });
    observer.observe(panel.current);
    const previous = document.body.style.paddingBottom;
    return () => { observer.disconnect(); document.body.style.paddingBottom = previous; };
  }, [visible, policy]);
  const save = (granted: boolean) => {
    saveChoices({ analytics: granted ? "granted" : "denied" });
    setOpen(false);
    setSettings(false);
    trigger.current?.focus({ preventScroll: true });
  };
  const content = <>
    <Cookie className="size-7 text-primary" aria-hidden="true" />
    <h2 id="cookie-title" className="text-2xl font-medium">{settings ? "Cookie settings" : "Your privacy, your choice"}</h2>
    <p id="cookie-description" className="text-sm leading-relaxed text-muted-foreground">We count visits without identifying you. If you accept, we also measure clicks. This helps us improve the site.</p>
    <Link to="/privacy" className="text-sm text-primary underline underline-offset-4">Read the privacy policy</Link>
    {settings && <div className="space-y-4 rounded-2xl border border-border bg-secondary/40 p-4">
      <div className="flex items-start justify-between gap-4"><div><p className="font-medium">Necessary</p><p className="mt-1 text-xs text-muted-foreground">Hosting, sign-in when used, and remembering your preferences.</p></div><span className="shrink-0 text-xs text-muted-foreground">Always on</span></div>
      <div className="flex items-center justify-between gap-4"><div><label htmlFor="cookie-analytics" className="font-medium">Analytics, provided by Lovable</label><p className="mt-1 text-xs text-muted-foreground">Optional measurement of clicks.</p></div><Switch id="cookie-analytics" checked={analytics && !privacySignal} onCheckedChange={setAnalytics} disabled={privacySignal} /></div>
      {privacySignal && <p className="text-xs text-muted-foreground">Your browser’s privacy signal applies. Optional analytics is off.</p>}
      <Button className="w-full rounded-full" onClick={() => save(analytics)}>Save preferences</Button>
    </div>}
    <div className="grid grid-cols-2 gap-3">
      <Button variant="petal" size="lg" className="rounded-full" onClick={() => save(false)}>Deny all</Button>
      <Button variant="petal" size="lg" className="rounded-full" onClick={() => save(true)} disabled={privacySignal}>Accept all</Button>
    </div>
    {!settings && <Button variant="ghost" className="rounded-full" onClick={() => setSettings(true)}>Cookie settings</Button>}
  </>;
  return <>
    <div inert={visible && !policy} className="no-print flex justify-center bg-background px-4 py-4"><button ref={trigger} className="portfolio-control text-xs text-muted-foreground underline underline-offset-4" onClick={() => { setAnalytics(readChoice("analytics") === "granted"); setSettings(true); setOpen(true); }}>Cookie settings</button></div>
    {policy ? visible && <div ref={panel} className="cookie-policy-panel no-print" aria-labelledby="cookie-title">{content}</div> :
      <Dialog.Root open={visible} modal={false}>
        <Dialog.Portal>
          {visible && <div className="cookie-backdrop no-print" aria-hidden="true" />}
          <Dialog.Content className="cookie-dialog no-print" aria-modal="true" aria-labelledby="cookie-title" aria-describedby="cookie-description" onEscapeKeyDown={event => event.preventDefault()} onPointerDownOutside={event => event.preventDefault()} onInteractOutside={event => event.preventDefault()} onKeyDown={event => {
            if (event.key !== "Tab") return;
            const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [role="switch"]:not(:disabled)'));
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          }}>
            {content}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>}
  </>;
}