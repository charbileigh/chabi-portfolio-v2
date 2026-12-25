import { useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SERVICE_STATUSES, searchConsoleServices, servicesForTenant } from "@/lib/navigator/catalogue";
import { CONSOLE_SCREENS, STUDY_TENANT, type ScreenKey } from "@/lib/navigator/study";

const PAGE_SIZE = 10;
const GROUPS = [...new Set(CONSOLE_SCREENS.map(screen => screen.group))];
const GUIDES = ["Getting started with the demo platform", "Reading a service summary", "What each service status means", "Asking for access to another area"];

/**
 * Manual navigation baseline: an ordinary menu-and-search console over the same fictional records the assistant reads.
 * It is a simplified stand-in written for this study, not a copy of any real product.
 */
export function ManualConsole({ onQuery, onOpen }: { onQuery?: () => void; onOpen?: (key: string) => void }) {
  const services = useMemo(() => servicesForTenant(STUDY_TENANT), []);
  const [screen, setScreen] = useState<ScreenKey>("dashboard");
  const [detail, setDetail] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const filtered = searchConsoleServices(STUDY_TENANT, search, status);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const selected = detail ? services.find(item => item.serviceId === detail) : undefined;
  const open = (key: ScreenKey) => { setScreen(key); setDetail(null); onOpen?.(key); };
  function submitSearch(event: FormEvent) { event.preventDefault(); setSearch(draft); setPage(0); onQuery?.(); }
  function resetSearch() { setDraft(""); setSearch(""); setStatus("all"); setPage(0); }
  const title = CONSOLE_SCREENS.find(item => item.key === screen)?.label ?? "";

  return <div className="grid min-w-0 overflow-hidden rounded-xl border bg-card md:grid-cols-[13rem_minmax(0,1fr)]" data-testid="manual-console">
    <nav aria-label="Demo platform menu" className="border-b bg-secondary/40 p-3 md:border-b-0 md:border-r md:p-4">
      <p className="px-2 text-sm font-semibold tracking-tight">Demo platform</p>
      <p className="mt-1 px-2 text-[0.65rem] text-muted-foreground">{STUDY_TENANT}</p>
      <div className="mt-3 grid grid-cols-2 gap-3 md:block md:space-y-4">{GROUPS.map(group => <div key={group} className="min-w-0">
        <p className="px-2 text-xs font-medium text-muted-foreground">{group}</p>
        <ul className="mt-1 space-y-1">{CONSOLE_SCREENS.filter(item => item.group === group).map(item => <li key={item.key}>
          <button type="button" onClick={() => open(item.key)} aria-current={screen === item.key ? "page" : undefined} className="min-h-11 w-full rounded-md px-3 text-left text-sm hover:bg-secondary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{item.label}</button>
        </li>)}</ul>
      </div>)}</div>
    </nav>
    <section aria-labelledby="console-screen-title" aria-live="polite" className="min-w-0 p-4 md:p-6">
      <p className="eyebrow mb-2">Manual workspace</p>
      <h3 id="console-screen-title" className="text-xl font-medium" data-testid="console-screen">{selected ? `Service ${selected.serviceId}` : title}</h3>
      {screen === "dashboard" && <>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Use the menu to move around. All records are fictional.</p>
        <div className="mt-4 flex flex-wrap gap-2"><Button type="button" onClick={() => open("service_overview")}>Find a service</Button><Button type="button" variant="outline" onClick={() => open("help_centre")}>Read user guides</Button></div>
        <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{SERVICE_STATUSES.map(name => <div key={name} className="rounded-lg border p-3"><dt className="text-xs text-muted-foreground">{name}</dt><dd className="mt-1 text-2xl font-medium">{services.filter(item => item.status === name).length}</dd></div>)}</dl>
      </>}
      {screen === "service_overview" && !selected && <>
        <form onSubmit={submitSearch} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <div><label htmlFor="console-search" className="text-sm font-medium">Search services</label><input id="console-search" type="search" value={draft} onChange={event => setDraft(event.target.value)} autoComplete="off" aria-describedby="console-search-help" placeholder="Reference, status or region" className="mt-1 min-h-11 w-full min-w-0 rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" /></div>
          <div><p id="console-status-label" className="text-sm font-medium">Status</p><Select value={status} onValueChange={value => { setStatus(value); setPage(0); }}><SelectTrigger aria-labelledby="console-status-label" className="mt-1 min-h-11 w-full min-w-40 bg-background text-base"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{SERVICE_STATUSES.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></div>
          <Button type="submit" variant="outline" className="min-h-11 self-end">Search</Button>
        </form>
        <p id="console-search-help" className="mt-2 text-xs leading-relaxed text-muted-foreground">Try 104, SVC DEMO 104, Degraded or north. Combine words to narrow your search.</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted-foreground" role="status">{filtered.length} {filtered.length === 1 ? "service" : "services"}{search.trim() ? ` matching “${search.trim()}”` : ""}{status !== "all" ? ` · ${status}` : ""}{pages > 1 ? ` · page ${page + 1} of ${pages}` : ""}</p>{(search || draft || status !== "all") && <Button type="button" variant="ghost" onClick={resetSearch}>Clear search and filters</Button>}</div>
        <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm">
          <caption className="sr-only">Services in {STUDY_TENANT}. Open a service to see its region and last update.</caption>
          <thead><tr className="border-b"><th scope="col" className="py-2 pr-3 font-medium">Reference</th><th scope="col" className="py-2 pr-3 font-medium">Status</th><th scope="col" className="py-2 pr-3 font-medium">Region</th><th scope="col" className="py-2 font-medium"><span className="sr-only">Open</span></th></tr></thead>
          <tbody>{visible.map(item => <tr key={item.serviceId} className="border-b"><th scope="row" className="py-2 pr-3 font-mono font-normal">{item.serviceId}</th><td className="py-2 pr-3">{item.status}</td><td className="py-2 pr-3">{item.region}</td><td className="py-1 text-right"><Button type="button" variant="ghost" className="min-h-11" onClick={() => { setDetail(item.serviceId); onOpen?.(item.serviceId); }}>Details<span className="sr-only"> for {item.serviceId}</span></Button></td></tr>)}</tbody>
        </table></div>
        {visible.length === 0 && <p className="mt-3 rounded-lg border bg-secondary/30 p-4 text-sm leading-relaxed">No service matches that search. Check the reference, try fewer words or clear the status filter. Only your organisation’s services are shown.</p>}
        {pages > 1 && <div className="mt-3 flex items-center gap-3"><Button type="button" variant="outline" className="min-h-11" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous page</Button><Button type="button" variant="outline" className="min-h-11" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next page</Button></div>}
      </>}
      {screen === "service_overview" && selected && <>
        <dl className="mt-4 rounded-lg border bg-secondary/30 p-4">{([["Reference", selected.serviceId], ["Status", selected.status], ["Region", selected.region], ["Last updated", selected.updatedAt ?? "Not provided"]] as const).map(([name, value]) => <div key={name} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-1 text-sm"><dt className="text-muted-foreground">{name}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>
        <Button type="button" variant="outline" className="mt-4 min-h-11" onClick={() => setDetail(null)}>Back to service overview</Button>
      </>}
      {screen === "support_cases" && <p className="mt-3 text-sm leading-relaxed">Support cases are not part of your role. Ask an administrator if you need access.</p>}
      {screen === "reports" && <>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Services by region.</p>
        <ul className="mt-3 space-y-2 text-sm">{[...new Set(services.map(item => item.region))].sort().map(name => <li key={name} className="flex justify-between gap-3 rounded-lg border px-3 py-2"><span>{name}</span><span className="font-medium">{services.filter(item => item.region === name).length}</span></li>)}</ul>
      </>}
      {screen === "help_centre" && <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">{GUIDES.map(guide => <li key={guide}>{guide}</li>)}</ul>}
      {screen === "account" && <dl className="mt-3 text-sm"><div className="flex gap-3 py-1"><dt className="text-muted-foreground">Organisation</dt><dd className="font-medium">{STUDY_TENANT}</dd></div><div className="flex gap-3 py-1"><dt className="text-muted-foreground">Role</dt><dd className="font-medium">Operator</dd></div></dl>}
    </section>
  </div>;
}
