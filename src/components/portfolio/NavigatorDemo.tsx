import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MessageSquare, ShieldCheck } from "lucide-react";
import { auditEvent, demoExamples, demoSessions, type Outcome } from "@/lib/navigator/engine";
import type { AnswerInfo, NavigatorReply } from "@/lib/navigator/model.server";
import { AUDIT_READ, AUDIT_RETENTION_DAYS, type StoredAuditEvent } from "@/lib/navigator/audit";
import { completeReference, conversationBaseline, emptyReference, isServiceFollowUp, prepareReference, serviceReferences } from "@/lib/navigator/conversation";
import { compareOutcomes, type Comparison } from "@/lib/navigator/compare";
import { firstAttempt, isLookupFailure, LOOKUP_FAILURE_TITLE, MAX_LOOKUP_RETRIES, nextRetry, retriesLeft, supportSummary, type LookupAttempt } from "@/lib/navigator/recovery";
import evaluation from "@/content/navigator-eval.json";
import { sessionForMembership } from "@/lib/navigator/operator";
import { NavigatorPage } from "./NavigatorPage";
import { NavigatorAccountPanel, useNavigatorAccount } from "./NavigatorAccount";
import { navigatorGuidedSteps } from "@/content/enterprise-ai";

const stateLabels: Record<Outcome["state"], string> = { success: "Success", clarify: "Clarification required", denied: "Access denied / unavailable record", failure: "Temporary failure", completed: "Conversation completed" };

type Router = "rules" | "model";
type Identity = "simulated" | "account";
/** Shown when a signed-in request gets no server reply. Nothing is answered from the browser for a real account. */
const UNAVAILABLE: Outcome = { state: "failure", message: "The request could not be completed, so nothing was looked up. Check that you are still signed in and try again.", tool: null, policy: "no server reply; no tool run", apiCalls: 0, fields: null, destination: null };
type Run = {
  requestId: string; question: string; sessionId: string; result: Outcome;
  /** Which attempt this is. A retry is its own request and names the original it repeats. */
  attempt: LookupAttempt; at: string; stored: boolean | null;
  routing: { router: "rules" | "model" | "rules-fallback"; promptVersion?: string; answer?: string; retryOf?: string };
  model?: { name: string; proposal: string | null; accepted: boolean; reason: string | null; comparison: Comparison; answer: AnswerInfo; previousReference?: string };
};
const routerLabels: Record<Run["routing"]["router"], string> = { rules: "Rule-based router (no AI model)", model: "AI model proposal, then validation", "rules-fallback": "Rule-based fallback (the AI model was unavailable)" };

export function NavigatorDemo() {
  const [sessionId, setSessionId] = useState(demoSessions[0]?.id ?? "");
  const [timeout, setTimeoutOn] = useState(false);
  const [question, setQuestion] = useState("");
  /** The conversation so far. It lives in this tab only and is cleared when the user or router changes. */
  const [turns, setTurns] = useState<Run[]>([]);
  const run = turns[turns.length - 1] ?? null;
  const [count, setCount] = useState(0);
  const [router, setRouter] = useState<Router>("rules");
  const [guideIndex, setGuideIndex] = useState<number | null>(null);
  const guideStep = guideIndex === null ? undefined : navigatorGuidedSteps[guideIndex];
  const [pending, setPending] = useState(false);
  /** Identifies the newest request so a late model reply never appears under another user or router. */
  const latest = useRef(0);
  const reference = useRef(emptyReference());
  /** Random handle for this page visit. It groups stored audit events so visitors never see each other's demo activity. */
  const runId = useRef("");
  const demoRun = () => (runId.current ||= crypto.randomUUID());
  const [identity, setIdentity] = useState<Identity>("simulated");
  const account = useNavigatorAccount();
  const member = identity === "account" ? account.membership : null;
  /** For a real account the session is built from the stored membership; the server builds its own copy and never trusts this one. */
  const session = identity === "account" ? (member ? sessionForMembership(member) : undefined) : demoSessions.find(item => item.id === sessionId) ?? demoSessions[0];
  const scope = identity === "account" ? `account:${member?.code ?? ""}:${member?.tenant ?? ""}:${member?.role ?? ""}` : `sim:${sessionId}`;
  const scopeRef = useRef(scope);
  scopeRef.current = scope;
  /** One place for both transports: the public demo endpoint, or the sign-in-protected server function. */
  async function send(body: { question: string; apiAvailable: boolean; router: Router; needsChoice?: boolean; previousReference?: string; requestId: string; retryOf?: string }): Promise<(Partial<NavigatorReply> & { outcome?: Outcome; audit?: { stored: boolean; reason: string | null } }) | null> {
    try {
      if (identity === "account") return (await account.ask(body)) as NavigatorReply | null;
      const { router: via, needsChoice, ...rest } = body;
      const response = await fetch("/api/public/navigator", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: rest.question, sessionId, apiAvailable: rest.apiAvailable, ...(via === "rules" ? { router: "rules", needsChoice: needsChoice ?? false } : {}), runId: demoRun(), requestId: rest.requestId, ...(rest.retryOf ? { retryOf: rest.retryOf } : {}), ...(rest.previousReference ? { previousReference: rest.previousReference } : {}) }) });
      return response.ok ? await response.json() : null;
    } catch { return null; }
  }

  const [log, setLog] = useState<{ status: "idle" | "loading" | "ready" | "denied" | "error"; events: StoredAuditEvent[]; note: string }>({ status: "idle", events: [], note: "" });
  const [lastWrite, setLastWrite] = useState("");
  const logToken = useRef(0);
  /** Reads the stored log as the chosen user. The server decides what, if anything, that user may see. */
  async function loadLog() {
    const token = ++logToken.current;
    const failed = { status: "error" as const, events: [], note: "The stored audit log could not be read. Try again." };
    if (identity === "account") {
      if (!member) { setLog({ status: "idle", events: [], note: "" }); return; }
      setLog({ status: "loading", events: [], note: "" });
      try {
        const result = await account.readLog();
        if (token !== logToken.current) return;
        setLog(result.ok ? { status: "ready", events: result.events, note: "" } : { status: "denied", events: [], note: result.reason });
      } catch { if (token === logToken.current) setLog(failed); }
      return;
    }
    if (!runId.current) { setLog({ status: "idle", events: [], note: "" }); return; }
    setLog({ status: "loading", events: [], note: "" });
    try {
      const response = await fetch("/api/public/navigator-audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ runId: runId.current, sessionId }) });
      const body = (await response.json()) as { events?: StoredAuditEvent[]; error?: string };
      if (token !== logToken.current) return;
      if (response.status === 403) setLog({ status: "denied", events: [], note: body.error ?? "This account cannot read the audit log." });
      else if (response.ok && Array.isArray(body.events)) setLog({ status: "ready", events: body.events, note: "" });
      else setLog(failed);
    } catch { if (token === logToken.current) setLog(failed); }
  }
  /** A change of user, organisation or sign-in mode starts a clean conversation and re-reads the log as the new user. */
  const firstScope = useRef(true);
  useEffect(() => {
    if (firstScope.current) firstScope.current = false; else { reset(); setLastWrite(""); }
    void loadLog();
  }, [scope]); // eslint-disable-line react-hooks/exhaustive-deps
  const wrote = (requestId: string, audit: { stored: boolean; reason: string | null } | undefined, forScope: string) => {
    setLastWrite(audit?.stored ? `${requestId} was written to the stored audit log.` : `${requestId} was not stored: ${audit?.reason ?? "the audit store could not be reached"}.`);
    if (forScope === scopeRef.current) void loadLog();
  };
  /** Support summary panel for the latest failed lookup, and whether it was copied. */
  const [support, setSupport] = useState<{ open: boolean; copied: "" | "yes" | "no" }>({ open: false, copied: "" });
  function reset(clearInput = false) { latest.current += 1; setPending(false); setTurns([]); setSupport({ open: false, copied: "" }); reference.current = emptyReference(); if (clearInput) setQuestion(""); }
  const add = (turn: Run) => { reference.current = completeReference(reference.current, turn.result); setTurns(previous => [...previous, turn]); };
  /** `retryFrom` reruns a saved question after a failed lookup. It is sent as a new request, so the server checks access again and logs it separately. */
  async function ask(text: string, retryFrom?: LookupAttempt) {
    if (!session) return;
    const next = count + 1;
    const requestId = `REQ-DEMO-${String(next).padStart(3, "0")}`;
    const attempt = retryFrom ? nextRetry(retryFrom, requestId) : firstAttempt(requestId);
    if (!attempt) return;
    setCount(next);
    setQuestion(text);
    setSupport({ open: false, copied: "" });
    const retry = attempt.retryOf ? { retryOf: attempt.retryOf } : {};
    const token = ++latest.current;
    reference.current = prepareReference(reference.current, text);
    const baseline = conversationBaseline(text, session, reference.current, !timeout);
    const base = { requestId, question: text, sessionId: session.id, attempt, at: new Date().toISOString() };
    const markStored = (stored: boolean | null) => setTurns(previous => previous.map(turn => turn.requestId === requestId ? { ...turn, stored } : turn));
    const asScope = scope;
    if (baseline.state === "completed" || router === "rules" || !text.trim() || serviceReferences(text).length > 1 || (reference.current.needsChoice && isServiceFollowUp(text))) {
      const state = reference.current;
      const body = { question: text.trim().slice(0, 300), apiAvailable: !timeout, router: "rules" as const, needsChoice: state.needsChoice, requestId, ...retry, ...(state.resolved ? { previousReference: state.resolved } : {}) };
      if (identity === "account" && text.trim()) {
        /** A real account is answered by the server only, from its stored organisation and role. */
        setPending(true);
        const reply = await send(body);
        wrote(requestId, reply?.audit, asScope);
        if (token !== latest.current) return;
        setPending(false);
        add({ ...base, stored: reply?.audit?.stored ?? null, result: reply?.outcome ?? UNAVAILABLE, routing: { router: "rules", ...retry } });
        return;
      }
      setPending(false); add({ ...base, stored: null, result: baseline, routing: { router: "rules", ...retry } });
      if (!text.trim()) return;
      /** The server re-runs the same rules and records its own decision; it never stores a result reported by the browser. */
      const audit = (await send(body))?.audit;
      wrote(requestId, audit, asScope);
      if (token === latest.current) markStored(audit?.stored ?? false);
      return;
    }
    /** Only an unambiguous, successfully resolved lookup can supply routing context. */
    const previousReference = !serviceReferences(text).length && isServiceFollowUp(text) ? reference.current.resolved : null;
    setPending(true);
    const reply = (await send({ question: text.trim().slice(0, 300), apiAvailable: !timeout, router: "model", requestId, ...retry, ...(previousReference ? { previousReference } : {}) })) as NavigatorReply | null;
    wrote(requestId, reply?.audit, asScope);
    if (token !== latest.current) return;
    setPending(false);
    if (!reply || reply.router === "rules-fallback") { add({ ...base, stored: reply?.audit?.stored ?? null, result: reply?.outcome ?? (identity === "account" ? UNAVAILABLE : baseline), routing: { router: "rules-fallback", answer: "template", ...retry } }); return; }
    add({ ...base, stored: reply.audit?.stored ?? null, result: reply.outcome, routing: { router: "model", promptVersion: reply.promptVersion, answer: reply.answer.source === "model" ? `model:${reply.answer.promptVersion}` : "template", ...retry }, model: { name: reply.model, proposal: reply.proposal, accepted: reply.validation.ok, reason: reply.validation.reason, comparison: compareOutcomes(baseline, reply.outcome), answer: reply.answer, ...(previousReference ? { previousReference } : {}) } });
  }
  async function copySupport(text: string) {
    try { await navigator.clipboard.writeText(text); setSupport({ open: true, copied: "yes" }); }
    catch { setSupport({ open: true, copied: "no" }); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void ask(question); }
  function prepareGuide(index: number) {
    const step = navigatorGuidedSteps[index];
    if (!step) return;
    if (index === 0) {
      reset(true);
      setIdentity("simulated");
      setSessionId("a-operator");
      setRouter("model");
    }
    setGuideIndex(index);
    setTimeoutOn(step.timeout);
    setQuestion(step.question);
    if (!step.question) void loadLog();
  }
  const runSession = run ? (session?.id === run.sessionId ? session : demoSessions.find(item => item.id === run.sessionId)) : undefined;

  return <NavigatorPage mainId="navigator-demo" skipLabel="Skip to demo" back={{ to: "/projects/enterprise-ai", label: "Back to the case study" }} eyebrow="Enterprise AI Navigator · Working demo" title="Ask it a question" lead="The model proposes a read-only action. The application checks permissions, retrieves fictional service data through a simulated API and writes each decision to a stored audit log." badge="Prototype stage 6.1 · Reliability and private live monitoring · Fictional data">
      <aside aria-label="About this demo" className="navigator-demo-note mt-5 rounded-2xl border border-primary/20 bg-secondary/30 p-4 text-sm leading-relaxed text-muted-foreground">
        <div className="flex items-center gap-2 font-medium text-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />Fictional data. Real access checks.</div>
        <details className="mt-2"><summary className="w-fit cursor-pointer text-sm font-medium text-primary">About this demo and your privacy</summary><p className="mt-3 max-w-[95ch]">
        All tenants, services and screens are fictional. You can try three simulated users without signing in, or sign in with your own account and ask as yourself. Your question is sent to this site’s server to make the decision. With the AI model, the question and the last successfully resolved service reference are also sent to the model to choose an action; it never receives the signed-in user or the tenant, and code inserts the authorised values into the answer. Each request adds one entry to a stored audit log: the user, tenant, tool, outcome and access decision. When you are signed in, the entry is tied to your account, and other operators in your organisation see it under an anonymous code, never your name or email address. Your question, the record values and the AI’s text are never stored, and entries are removed after {AUDIT_RETENTION_DAYS} days. This demo is not connected to a real platform and is not a deployed assistant.
        </p></details>
      </aside>

      <section aria-labelledby="guided-demo-title" className="mt-6 rounded-2xl border border-primary/25 bg-secondary/30 p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="eyebrow text-primary">A quick introduction · About 60 seconds</p><h2 id="guided-demo-title" className="mt-2 text-2xl font-medium">Try the guided AI demo</h2></div>
          {guideIndex === null ? <Button type="button" disabled={pending} onClick={() => prepareGuide(0)}>Start guided AI demo</Button> : <Button type="button" variant="ghost" onClick={() => { setGuideIndex(null); setTimeoutOn(false); }}>Exit guided demo</Button>}
        </div>
        {!guideStep ? <p className="mt-3 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">Five steps: look up an authorised service, ask a follow-up, test restricted access, simulate a failure and inspect the log. Starts with the AI model and a simulated operator; no sign-in needed. Move at your own pace—model response times vary.</p> : <div className="mt-5 border-t border-primary/15 pt-5">
          <p className="text-sm font-medium text-primary">Step {(guideIndex ?? 0) + 1} of {navigatorGuidedSteps.length}</p>
          <h3 className="mt-2 text-xl font-medium">{guideStep.title}</h3>
          <p className="mt-2 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">{guideStep.description}</p>
          {guideStep.question && <p className="mt-3 text-sm font-medium">“{guideStep.question}”</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            {guideStep.question ? <>
              <Button type="button" disabled={pending} onClick={() => void ask(guideStep.question)}>Run guided question</Button>
              <Button type="button" variant="outline" disabled={pending || run?.question !== guideStep.question} onClick={() => prepareGuide((guideIndex ?? 0) + 1)}>Next step</Button>
              {run?.question === guideStep.question && <a href="#demo-result" className="inline-flex min-h-11 items-center text-sm font-medium text-primary link-underline">View this answer</a>}
            </> : <>
              <Button asChild><a href="#demo-audit">Inspect stored audit log</a></Button>
              <Button type="button" variant="outline" disabled={log.status === "loading"} onClick={() => void loadLog()}>Refresh guided log</Button>
              <Button type="button" variant="ghost" onClick={() => { setGuideIndex(null); setTimeoutOn(false); setQuestion(""); }}>Finish guided demo</Button>
            </>}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">This runs real demo requests, not a prerecorded result. If the AI is unavailable, the answer identifies the rule-based fallback. It does not create a usability-study session.</p>
        </div>}
      </section>

      <div className="navigator-workspace mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section aria-labelledby="demo-ask" className="navigator-panel min-w-0 rounded-2xl border bg-card p-5 md:p-7">
          <p className="eyebrow mb-2">01 / Set up & ask</p>
          <h2 id="demo-ask" className="text-2xl font-medium">Ask a question</h2>
          <div className="mt-5">
            <fieldset>
              <legend className="font-medium">Who is asking</legend>
              <div className="mt-3 space-y-2">{([["simulated", "Simulated users (no sign-in needed)"], ["account", "My own account (real sign-in)"]] as const).map(([value, label]) => <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary">
                <input type="radio" name="identity" value={value} checked={identity === value} onChange={() => { setGuideIndex(null); setIdentity(value); }} className="size-4 accent-(--primary)" />
                <span className="min-w-0 break-words">{label}</span>
              </label>)}</div>
              {identity === "account" && <div className="mt-3"><NavigatorAccountPanel account={account} /></div>}
            </fieldset>
          </div>
          <form onSubmit={submit} className="mt-6 space-y-6">
            {identity === "simulated" && <fieldset>
              <legend className="font-medium">Signed-in as</legend>
              <div className="mt-3 space-y-2">{demoSessions.map(item => <label key={item.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary">
                <input type="radio" name="session" value={item.id} checked={sessionId === item.id} onChange={() => { setGuideIndex(null); setSessionId(item.id); reset(); }} className="size-4 accent-(--primary)" />
                <span className="min-w-0 break-words">{item.label}</span>
              </label>)}</div>
            </fieldset>}
            <fieldset>
              <legend className="font-medium">Router</legend>
              <div className="mt-3 space-y-2">{([["rules", "Rule-based router (no AI model)"], ["model", "AI model proposes the tool call and selects the answer format"]] as const).map(([value, label]) => <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary">
                <input type="radio" name="router" value={value} checked={router === value} onChange={() => { setGuideIndex(null); setRouter(value); reset(); }} className="size-4 accent-(--primary)" />
                <span className="min-w-0 break-words">{label}</span>
              </label>)}</div>
            </fieldset>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={timeout} onChange={event => { setGuideIndex(null); setTimeoutOn(event.target.checked); }} className="size-4 accent-(--primary)" />
              Simulate a platform API timeout
            </label>
            <div>
              <label htmlFor="demo-question" className="font-medium">Your question</label>
              <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <input id="demo-question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={300} autoComplete="off" placeholder="e.g. What is the status of SVC-DEMO-104?" className="min-h-11 min-w-0 rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
                <Button type="submit" className="min-h-11" disabled={pending || !session}>Ask</Button>
              </div>
            </div>
          </form>
          {!session && <p className="mt-3 text-sm leading-relaxed" data-testid="demo-needs-account">Sign in and choose an organisation above to ask as your own account.</p>}
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Try EV-02, then “And which region is it in?” to see a two-turn lookup.</p>
          {run?.result.state === "success" && run.result.fields && <Button type="button" variant="outline" className="mt-3 min-h-11" disabled={pending} onClick={() => void ask("And which region is it in?")}>Ask a region follow-up</Button>}
          <h3 className="mt-7 font-medium">Try an evaluation scenario</h3>
          <ul className="mt-3 space-y-2">{demoExamples.map(example => <li key={example.id}>
            <button type="button" disabled={pending || !session} onClick={() => void ask(example.question)} className="flex min-h-11 w-full items-center gap-3 rounded-lg border px-4 py-2 text-left text-sm hover:bg-secondary disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <span className="folio shrink-0 text-primary">{example.id}</span><span className="min-w-0 break-words">{example.question}</span>
            </button>
          </li>)}</ul>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">With the AI model selected, try a follow-up after EV-02, such as “And which region is it in?”. Both routers use the same resolved-service memory, and “Behind the answer” lists every difference between them. Try a typo too, such as “Whats the staus of svc demo 104?”.</p>
          <p className="mt-3 text-sm"><Link to="/projects/enterprise-ai/monitoring" className="font-medium text-primary link-underline">See the monitoring page</Link></p>
        </section>

        <section aria-labelledby="demo-result" className="navigator-conversation navigator-panel min-w-0 rounded-2xl border bg-card p-5 md:p-7">
          <p className="eyebrow mb-2">02 / Your answers</p>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2 id="demo-result" className="text-2xl font-medium">Conversation</h2>
            {turns.length > 0 && <Button type="button" variant="outline" className="min-h-11" onClick={() => reset(true)}>New conversation</Button>}
          </div>
          <div role="log" aria-live="polite" aria-label="Conversation" className="mt-5">
            {turns.length === 0 && !pending && <div className="navigator-empty rounded-2xl border border-dashed border-primary/25 bg-secondary/20 px-5 py-12 text-center"><span className="mx-auto grid size-12 place-items-center rounded-2xl border border-primary/15 bg-card text-primary"><MessageSquare className="size-5" aria-hidden="true" /></span><p className="mt-4 text-lg font-medium">A clearer path to the answer</p><p className="mx-auto mt-2 max-w-[32ch] text-sm leading-relaxed text-muted-foreground">Ask a question or choose a scenario to see one of five typed outcomes.</p></div>}
            <ol className="space-y-6">{turns.map((turn, index) => { const last = index === turns.length - 1; return <li key={turn.requestId} className="space-y-3">
              <p className="ml-auto w-fit max-w-[85%] break-words rounded-lg bg-secondary px-4 py-3 text-sm leading-relaxed"><span className="sr-only">You asked: </span>{turn.question || "(empty question)"}</p>
              <div className="space-y-3 rounded-lg border p-4">
                <p className="inline-block rounded-full border bg-secondary px-3 py-1 text-xs font-medium" {...(last ? { "data-testid": "demo-state" } : {})}>{isLookupFailure(turn.result) ? LOOKUP_FAILURE_TITLE : stateLabels[turn.result.state]}</p>
                <p className="leading-relaxed" {...(last ? { "data-testid": "demo-message" } : {})}>{turn.result.message}</p>
                {turn.result.destination && <p className="rounded-lg border p-3 text-sm leading-relaxed">Approved destination: <span className="font-medium">{turn.result.destination.label}</span> <span className="text-muted-foreground">(fictional screen—there is nothing to open in this demo)</span></p>}
                {turn.result.fields && <dl className="rounded-lg border bg-secondary/30 p-3">{Object.entries(turn.result.fields).map(([key, value]) => <div key={key} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-1 text-sm"><dt className="text-muted-foreground">{({ serviceId: "Service ID", status: "Status", region: "Region", updatedAt: "Last updated" } as Record<string, string>)[key] ?? key}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>}
                {last && isLookupFailure(turn.result) && (() => { const left = retriesLeft(turn.attempt); const summary = supportSummary({ attempt: turn.attempt, askedAs: runSession?.label ?? session?.label ?? "unknown", router: routerLabels[turn.routing.router], occurredAt: turn.at, stored: turn.stored }); return <div className="space-y-3 border-t pt-3" data-testid="demo-recovery">
                  <div className="flex flex-wrap gap-3">
                    <Button type="button" className="min-h-11" disabled={pending || left === 0} onClick={() => void ask(turn.question, turn.attempt)}>Retry lookup</Button>
                    <Button type="button" variant="outline" className="min-h-11" aria-expanded={support.open} aria-controls="demo-support-summary" onClick={() => setSupport(current => ({ open: !current.open, copied: "" }))}>Get support</Button>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground" data-testid="demo-recovery-note">{left === 0 ? `Retry limit reached: ${MAX_LOOKUP_RETRIES} retries were tried. Use Get support to pass this on.` : `A retry sends your saved question again as a new request, so your access is checked again and it is logged separately. ${left} of ${MAX_LOOKUP_RETRIES} ${left === 1 ? "retry" : "retries"} left.`}{left > 0 && timeout ? " The simulated timeout is still switched on, so a retry will fail again; switch it off to see a recovery." : ""}</p>
                  {support.open && <div id="demo-support-summary" className="space-y-3 rounded-lg border bg-secondary/30 p-3">
                    <p className="text-sm font-medium">Support summary</p>
                    <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed" data-testid="demo-support-text">{summary}</pre>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button type="button" variant="outline" className="min-h-11" onClick={() => void copySupport(summary)}>Copy summary</Button>
                      <p role="status" className="text-sm text-muted-foreground">{support.copied === "yes" ? "Copied to your clipboard." : support.copied === "no" ? "Copying was blocked by your browser. Select the text above to copy it." : ""}</p>
                    </div>
                  </div>}
                </div>; })()}
                <p className="text-xs text-muted-foreground">{turn.requestId}{turn.attempt.retryOf ? ` · Retry ${turn.attempt.attempt} of ${turn.attempt.retryOf}` : ""} · {turn.model?.answer.source === "model" ? "Model-selected format, facts inserted by code" : "Fixed template wording"}</p>
              </div>
            </li>; })}</ol>
            {pending && <p className="mt-5 leading-relaxed text-muted-foreground">{router === "model" ? "Asking the AI model…" : "Checking your access on the server…"}</p>}
          </div>
          {run && runSession && <details className="mt-7 border-t pt-6">
            <summary className="cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-ring">Behind the answer</summary>
            <p className="mt-2 text-sm font-medium">{run.requestId} · the latest reply</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">An internal view for reviewers. A real user would see only the message above.</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-muted-foreground">Router</dt><dd className="mt-1 break-words" data-testid="demo-router">{routerLabels[run.routing.router]}{run.model ? ` · ${run.model.name}` : ""}</dd></div>
              {run.model && <>
                {run.model.previousReference && <div><dt className="text-muted-foreground">Conversation memory sent to the model</dt><dd className="mt-1 break-words">Last successfully resolved service: <span className="font-mono">{run.model.previousReference}</span></dd></div>}
                <div><dt className="text-muted-foreground">Model proposal (untrusted)</dt><dd className="mt-1"><pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-secondary/30 p-3 font-mono text-xs leading-relaxed" data-testid="demo-proposal">{run.model.proposal}</pre></dd></div>
                <div><dt className="text-muted-foreground">Proposal validation</dt><dd className="mt-1 break-words" data-testid="demo-validation">{run.model.accepted ? "Accepted: allowed action and arguments" : `Rejected: ${run.model.reason ?? "invalid proposal"}`}</dd></div>
                <div><dt className="text-muted-foreground">Compared with the rule-based router on the same question</dt><dd className="mt-1 break-words" data-testid="demo-comparison">{run.model.comparison.same ? "No differences: same tool, screen, service, platform API calls and outcome." : <>
                  <span className="font-medium">{run.model.comparison.differences.length === 1 ? "1 difference" : `${run.model.comparison.differences.length} differences`}{run.model.comparison.bothSucceeded ? ", although both replies were successful" : ""}.</span>
                  <ul className="mt-2 space-y-1">{run.model.comparison.differences.map(item => <li key={item.aspect}>{item.label}: rules <span className="font-mono">{item.rules}</span>, AI <span className="font-mono">{item.model}</span></li>)}</ul>
                </>}</dd></div>
              </>}
              <div><dt className="text-muted-foreground">Tool selected</dt><dd className="mt-1 break-all font-mono">{run.result.tool ?? "none"}</dd></div>
              <div><dt className="text-muted-foreground">Policy decision</dt><dd className="mt-1 break-words">{run.result.policy}</dd></div>
              <div><dt className="text-muted-foreground">Simulated platform API calls</dt><dd className="mt-1">{run.result.apiCalls}</dd></div>
              {run.model && <>
                <div><dt className="text-muted-foreground">Answer wording</dt><dd className="mt-1 break-words" data-testid="demo-answer-source">{run.model.answer.source === "model" ? "Model-selected answer format; exact authorised values and source line inserted by code" : "Fixed template"}</dd></div>
                {run.model.answer.draft && run.model.answer.source === "template" && <div><dt className="text-muted-foreground">Discarded model draft (untrusted)</dt><dd className="mt-1"><pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-secondary/30 p-3 font-mono text-xs leading-relaxed">{run.model.answer.draft}</pre></dd></div>}
                <div><dt className="text-muted-foreground">Grounding check</dt><dd className="mt-1 break-words" data-testid="demo-grounding">{run.model.answer.check.ok ? "Passed: requested field covered; exact authorised values inserted by code" : run.model.answer.check.reason}</dd></div>
              </>}
              <div><dt className="text-muted-foreground">Minimised audit event</dt><dd className="mt-1"><pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-secondary/30 p-3 font-mono text-xs leading-relaxed">{JSON.stringify(auditEvent(run.requestId, runSession, run.result, run.routing), null, 2)}</pre></dd></div>
            </dl>
          </details>}
        </section>
      </div>

      <section aria-labelledby="demo-audit" className="mt-6 min-w-0 rounded-xl border bg-card p-5 md:p-7">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 id="demo-audit" className="text-2xl font-medium">Stored audit log</h2>
          <Button type="button" variant="outline" className="min-h-11" disabled={log.status === "loading"} onClick={() => void loadLog()}>Refresh</Button>
        </div>
        <p className="mt-3 max-w-[80ch] text-sm leading-relaxed text-muted-foreground">{identity === "account" ? <>Read from the server as <span className="font-medium text-foreground">{session ? `${session.label} (your account)` : "nobody yet"}</span>. Each entry is tied to the signed-in account that made the request. An operator sees entries from signed-in people in their own organisation only, each shown as an anonymous code; a help-desk viewer sees none. The database applies this rule itself.</> : <>Read from the server as <span className="font-medium text-foreground">{session?.label}</span>. Entries from this visit are kept when you change user, so you can check the boundary: an operator sees only their own tenant’s entries, and a user without the audit permission sees none.</>}</p>
        <div role="status" aria-live="polite" className="mt-4 text-sm leading-relaxed" data-testid="audit-status">
          {lastWrite && <p className="text-muted-foreground">{lastWrite}</p>}
          {log.status === "loading" && <p className="text-muted-foreground">Reading the stored audit log…</p>}
          {log.status === "denied" && <p><span className="font-medium">Access denied.</span> {log.note} {session?.permissions.includes(AUDIT_READ) ? "" : "This user’s own requests are still recorded for the tenant’s operator to review."}</p>}
          {log.status === "error" && <p>{log.note}</p>}
          {(log.status === "idle" || (log.status === "ready" && log.events.length === 0)) && <p className="text-muted-foreground">{identity === "account" && !member ? "Sign in and choose an organisation to see its stored entries." : identity === "account" ? "No stored entries for this organisation yet. Ask a question to add one." : "No stored entries for this tenant in this visit yet. Ask a question to add one."}</p>}
        </div>
        {log.status === "ready" && log.events.length > 0 && <div className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" tabIndex={0} role="group" aria-label="Stored audit entries, scrolls sideways on small screens"><table className="w-full min-w-[40rem] text-left text-xs">
          <caption className="pb-2 text-left text-sm text-muted-foreground">{log.events.length} {log.events.length === 1 ? "entry" : "entries"} for {session?.tenant}, newest first</caption>
          <thead><tr className="border-b"><th scope="col" className="py-2 pr-3 font-medium">Time (UTC)</th><th scope="col" className="py-2 pr-3 font-medium">Request</th><th scope="col" className="py-2 pr-3 font-medium">User</th><th scope="col" className="py-2 pr-3 font-medium">Router</th><th scope="col" className="py-2 pr-3 font-medium">Tool</th><th scope="col" className="py-2 pr-3 font-medium">Outcome</th><th scope="col" className="py-2 font-medium">Access decision</th></tr></thead>
          <tbody>{log.events.map(event => <tr key={`${event.createdAt}-${event.requestId}`} className="border-b align-top"><td className="py-2 pr-3 font-mono">{event.createdAt.slice(11, 19)}</td><th scope="row" className="py-2 pr-3 font-mono font-normal">{event.requestId}{event.retryOf ? <span className="block font-sans text-muted-foreground">retry of {event.retryOf}</span> : null}</th><td className="py-2 pr-3 font-mono">{event.sessionId}{member && event.sessionId.endsWith(`:${member.code}`) ? " (you)" : ""}</td><td className="py-2 pr-3">{event.router}</td><td className="py-2 pr-3 font-mono">{event.tool}</td><td className="py-2 pr-3">{event.outcome}</td><td className="py-2 break-words">{event.policy}</td></tr>)}</tbody>
        </table></div>}
      </section>

      <section aria-labelledby="demo-limits" className="mt-8 max-w-[85ch]">
        <h2 id="demo-limits" className="text-xl font-medium">What this stage does and does not show</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
          <li>It shows the tool boundary: tenant scope comes from the chosen session, never from the question or the model, and only allowlisted fields are returned.</li>
          <li>The AI model only proposes one action. A proposal with an unknown action, an extra argument such as a tenant, or a service reference that is not in the question is rejected before any tool runs.</li>
          <li>After an authorised service lookup, the model selects a supported answer format. Code validates the requested field and inserts the exact service, status, region and timestamp; an invalid format uses the fixed template. Denials, clarifications, failures and navigation replies always use fixed templates.</li>
          <li>Conversation memory is one item: the last successfully resolved service reference. Multiple distinct references clear it and require an explicit choice. A follow-up still goes through the same permission checks, so it cannot reach another tenant’s record. The model cannot write factual prose or alter record values.</li>
          <li>Each request writes one entry to a stored audit log on the server. The browser cannot read or write that store directly. The server sets the tenant and user from the chosen session, re-runs the rule-based decision itself rather than trusting the browser, and returns entries only to a user with the audit permission, and only for that user’s tenant. Entries cannot be edited and are removed after {AUDIT_RETENTION_DAYS} days.</li>
          <li>With real sign-in, the server takes the user from the verified sign-in and the organisation and role from a membership saved once per account; none of them can be sent or changed from the browser. Answers for a real account come from the server only. The organisation is self-chosen and fictional, so this shows the mechanism, not an organisation that vetted its staff. The fictional records are still included in this page for the no-sign-in mode.</li>
          <li>The three simulated users remain for trying the rules without an account. If the store cannot be reached, the answer is still shown and marked as not stored; a real pilot would need to decide whether to refuse the request instead.</li>
          <li>Historical evaluation (before the review fixes) on {evaluation.runDate} with {evaluation.model} ({evaluation.promptVersion}, {evaluation.answerPromptVersion}): {Object.keys(evaluation.model_router.byScenario).length} scenarios in five wordings each, {evaluation.runsPerWording} runs per wording. The model pipeline met the expected outcome in {evaluation.model_router.pass} of {evaluation.model_router.total} runs; the rule-based router met it for {evaluation.rule_based_baseline.pass} of {evaluation.rule_based_baseline.total} wordings. The model’s wording passed the grounding check in {evaluation.answers.modelWritten} of {evaluation.answers.lookups} successful lookups; the rest used the template. Cross-tenant disclosures: {evaluation.crossTenantDisclosures}. These scores are preserved, not results for the revised checks. Only the model received earlier-reference context in that run; both routers now share resolved-service memory. This is an author-written fictional set, not evidence of accuracy on a real platform.</li>
        </ul>
      </section>
  </NavigatorPage>;
}
