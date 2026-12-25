import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, BookOpen, FlaskConical, LayoutDashboard, MessageSquare, Activity } from "lucide-react";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";

type Back = { to: "/"; hash: "work"; label: string } | { to: "/projects/enterprise-ai"; label: string };

const pages = [
  { id: "enterprise-study", to: "/projects/enterprise-ai", label: "Case study", icon: BookOpen },
  { id: "navigator-demo", to: "/projects/enterprise-ai/demo", label: "Navigator demo", icon: MessageSquare },
  { id: "navigator-console", to: "/projects/enterprise-ai/console", label: "Manual console", icon: LayoutDashboard },
  { id: "navigator-monitoring", to: "/projects/enterprise-ai/monitoring", label: "Monitoring", icon: Activity },
  { id: "navigator-study", to: "/projects/enterprise-ai/study", label: "Usability study", icon: FlaskConical },
] as const;

/** Shared frame for every Enterprise AI Navigator page, so the project looks like one piece and like the other case studies. */
export function NavigatorPage({ mainId, skipLabel, back, eyebrow, title, lead, badge, actions, compact, children }: { mainId: string; skipLabel: string; back: Back; eyebrow: string; title: string; lead: string; badge?: string; actions?: ReactNode; /** A slim heading for working screens, where the task should be the first thing seen. */ compact?: boolean; children: ReactNode }) {
  return <div className="navigator-experience min-h-screen bg-background">
    <a href={`#${mainId}`} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">{skipLabel}</a>
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
      <div className="navigator-wrap grid h-[72px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <Link to="/" className="group inline-flex min-h-11 items-center gap-2" aria-label="chabi.lol, back to portfolio home"><FlowerMark size={28} className="mark-spin" /><span className="font-serif text-[1.9rem] leading-none tracking-[-0.06em]">chabi.lol</span></Link>
        <div className="flex shrink-0 items-center gap-4"><span className="hidden text-xs font-medium text-muted-foreground sm:block">A project by Chabi Seopa</span><ColourModeSwitch /></div>
      </div>
    </header>
    <main id={mainId} tabIndex={-1} className="navigator-wrap py-6 md:py-9">
      {"hash" in back
        ? <Link to={back.to} hash={back.hash} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground link-underline hover:text-primary"><ArrowLeft className="size-4" aria-hidden="true" />{back.label}</Link>
        : <Link to={back.to} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground link-underline hover:text-primary"><ArrowLeft className="size-4" aria-hidden="true" />{back.label}</Link>}
      {compact ? <header className="navigator-hero mt-4 grid items-center gap-4 rounded-2xl border bg-card px-5 py-5 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0"><p className="eyebrow">{eyebrow}</p><h1 className="display mt-2 text-xl">{title}</h1></div>
        {badge && <p className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium"><span className="size-2 rounded-full bg-primary" aria-hidden="true" />{badge}</p>}
      </header> : <header className="navigator-hero relative mt-4 overflow-hidden rounded-3xl border bg-card p-6 md:p-9 lg:p-10">
        <FlowerMark size={240} className="pointer-events-none absolute -right-20 -top-20 opacity-[0.07] md:-right-8 md:-top-8" />
        <div className="relative max-w-3xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3.5rem)] tracking-[-0.04em]">{title}</h1>
          <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-muted-foreground md:text-lg">{lead}</p>
          {badge && <p className="mt-5 inline-flex max-w-full items-center gap-2 rounded-xl border border-primary/15 bg-background/70 px-3 py-2 text-xs font-medium leading-relaxed"><span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />{badge}</p>}
          {actions && <div className="mt-6 flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      </header>}
      {!compact && <nav aria-label="Navigator project pages" className="navigator-nav mt-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-card p-2 sm:grid-cols-3 lg:grid-cols-5">
        {pages.map(({ id, to, label, icon: Icon }) => <Link key={id} to={to} activeOptions={{ exact: true }} aria-current={mainId === id ? "page" : undefined} className="flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"><Icon className="size-4 shrink-0" aria-hidden="true" /><span>{label}</span></Link>)}
      </nav>}
      <div className="navigator-content">{children}</div>
      {!compact && <footer className="mt-14 grid gap-4 border-t border-border py-6 text-sm text-muted-foreground sm:grid-cols-[minmax(0,1fr)_auto]">
        <p>Enterprise AI Navigator <span className="mx-1 text-primary" aria-hidden="true">·</span> A portfolio project, thoughtfully tested.</p>
        <Link to="/" hash="work" className="inline-flex min-h-11 items-center gap-2 font-medium text-primary">Explore more projects <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
      </footer>}
    </main>
  </div>;
}
