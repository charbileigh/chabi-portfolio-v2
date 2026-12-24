import { useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auditEvent, demoExamples, demoSessions, handleQuestion, type Outcome } from "@/lib/navigator/engine";
import type { NavigatorReply } from "@/lib/navigator/model.server";
import evaluation from "@/content/navigator-eval.json";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";

const stateLabels: Record<Outcome["state"], string> = { success: "Success", clarify: "Clarification required", denied: "Access denied / unavailable record", failure: "Temporary failure" };

type Router = "rules" | "model";
type Run = {
  requestId: string; question: string; sessionId: string; result: Outcome;
  routing: { router: "rules" | "model" | "rules-fallback"; promptVersion?: string };
  model?: { name: string; proposal: string | null; accepted: boolean; reason: string | null; baseline: Outcome["state"] };
};
const routerLabels: Record<Run["routing"]["router"], string> = { rules: "Rule-based router (no AI model)", model: "AI model proposal, then validation", "rules-fallback": "Rule-based fallback (the AI model was unavailable)" };

export function NavigatorDemo() {
  const [sessionId, setSessionId] = useState(demoSessions[0]?.id ?? "");
  const [timeout, setTimeoutOn] = useState(false);
  const [question, setQuestion] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const [count, setCount] = useState(0);
  const [router, setRouter] = useState<Router>("rules");
  const [pending, setPending] = useState(false);
  /** Identifies the newest request so a late model reply never appears under another user or router. */
  const latest = useRef(0);
  function reset() { latest.current += 1; setPending(false); setRun(null); }
  const session = demoSessions.find(item => item.id === sessionId) ?? demoSessions[0];

  async function ask(text: string) {
    if (!session) return;
    const next = count + 1;
    setCount(next);
    setQuestion(text);
    const requestId = `REQ-DEMO-${String(next).padStart(3, "0")}`;
    const token = ++latest.current;
    const baseline = handleQuestion(text, session, { apiAvailable: !timeout });
    const base = { requestId, question: text, sessionId: session.id };
    if (router === "rules" || !text.trim()) { setPending(false); setRun({ ...base, result: baseline, routing: { router: "rules" } }); return; }
    setRun(null);
    setPending(true);
    let reply: NavigatorReply | null = null;
    try {
      const response = await fetch("/api/public/navigator", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text.trim().slice(0, 300), sessionId: session.id, apiAvailable: !timeout }) });
      if (response.ok) reply = (await response.json()) as NavigatorReply;
    } catch { reply = null; }
    if (token !== latest.current) return;
    setPending(false);
    if (!reply || reply.router === "rules-fallback") { setRun({ ...base, result: reply?.outcome ?? baseline, routing: { router: "rules-fallback" } }); return; }
    setRun({ ...base, result: reply.outcome, routing: { router: "model", promptVersion: reply.promptVersion }, model: { name: reply.model, proposal: reply.proposal, accepted: reply.validation.ok, reason: reply.validation.reason, baseline: baseline.state } });
  }
  function submit(event: FormEvent) { event.preventDefault(); void ask(question); }
  const runSession = run ? demoSessions.find(item => item.id === run.sessionId) : undefined;

  return <div className="min-h-screen bg-background">
    <a href="#navigator-demo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">Skip to demo</a>
    <header className="border-b bg-background">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2" aria-label="chabi.lol, back to portfolio home"><FlowerMark size={28} /><span className="text-[1.9rem] tracking-[-0.06em]">chabi.lol</span></Link>
        <ColourModeSwitch />
      </div>
    </header>
    <main id="navigator-demo" tabIndex={-1} className="wrap py-8 md:py-14">
      <Link to="/projects/enterprise-ai" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground link-underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to the design case study</Link>
      <header className="mt-7 max-w-4xl">
        <p className="eyebrow text-primary">Prototype stage 2 · Model-proposed tool calls · Fictional data</p>
        <h1 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.08] tracking-[-0.04em]">Enterprise AI Navigator demo</h1>
        <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">Two narrow tools, a simulated platform API and permission checks. Choose the rule-based router, or let an AI model propose the tool call: the proposal is validated before anything runs, and the same permission checks decide the answer.</p>
      </header>
      <aside aria-label="About this demo" className="mt-6 rounded-lg border border-primary/25 bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
        All tenants, services and screens are fictional. With the rule-based router, everything stays in your browser. With the AI model, only your question text is sent to the model; it never receives the signed-in user, the tenant or any record. This demo is not connected to a real platform and is not a deployed assistant.
      </aside>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="demo-ask" className="min-w-0 rounded-xl border bg-card p-5 md:p-7">
          <h2 id="demo-ask" className="text-2xl font-medium">Ask a question</h2>
          <form onSubmit={submit} className="mt-5 space-y-6">
            <fieldset>
              <legend className="font-medium">Signed-in as</legend>
              <div className="mt-3 space-y-2">{demoSessions.map(item => <label key={item.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary">
                <input type="radio" name="session" value={item.id} checked={sessionId === item.id} onChange={() => { setSessionId(item.id); reset(); }} className="size-4 accent-(--primary)" />
                <span className="min-w-0 break-words">{item.label}</span>
              </label>)}</div>
            </fieldset>
            <fieldset>
              <legend className="font-medium">Router</legend>
              <div className="mt-3 space-y-2">{([["rules", "Rule-based router (no AI model)"], ["model", "AI model proposes the tool call"]] as const).map(([value, label]) => <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary">
                <input type="radio" name="router" value={value} checked={router === value} onChange={() => { setRouter(value); reset(); }} className="size-4 accent-(--primary)" />
                <span className="min-w-0 break-words">{label}</span>
              </label>)}</div>
            </fieldset>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={timeout} onChange={event => setTimeoutOn(event.target.checked)} className="size-4 accent-(--primary)" />
              Simulate a platform API timeout
            </label>
            <div>
              <label htmlFor="demo-question" className="font-medium">Your question</label>
              <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <input id="demo-question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={300} autoComplete="off" placeholder="e.g. What is the status of SVC-DEMO-104?" className="min-h-11 min-w-0 rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
                <Button type="submit" className="min-h-11" disabled={pending}>Ask</Button>
              </div>
            </div>
          </form>
          <h3 className="mt-7 font-medium">Try an evaluation scenario</h3>
          <ul className="mt-3 space-y-2">{demoExamples.map(example => <li key={example.id}>
            <button type="button" disabled={pending} onClick={() => void ask(example.question)} className="flex min-h-11 w-full items-center gap-3 rounded-lg border px-4 py-2 text-left text-sm hover:bg-secondary disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <span className="folio shrink-0 text-primary">{example.id}</span><span className="min-w-0 break-words">{example.question}</span>
            </button>
          </li>)}</ul>
        </section>

        <section aria-labelledby="demo-result" className="min-w-0 rounded-xl border bg-card p-5 md:p-7">
          <h2 id="demo-result" className="text-2xl font-medium">Result</h2>
          <div role="status" aria-live="polite" className="mt-5">
            {pending ? <p className="leading-relaxed text-muted-foreground">Asking the AI model for a proposal…</p> : !run ? <p className="leading-relaxed text-muted-foreground">Ask a question or choose a scenario to see one of four typed outcomes.</p> : <div className="space-y-5">
              <p className="text-sm text-muted-foreground">You asked: “{run.question}”</p>
              <p className="inline-block rounded-full border bg-secondary px-4 py-2 text-sm font-medium" data-testid="demo-state">{stateLabels[run.result.state]}</p>
              <p className="text-lg leading-relaxed" data-testid="demo-message">{run.result.message}</p>
              {run.result.destination && <p className="rounded-lg border p-4 text-sm leading-relaxed">Approved destination: <span className="font-medium">{run.result.destination.label}</span> <span className="text-muted-foreground">(fictional screen—there is nothing to open in this demo)</span></p>}
              {run.result.fields && <dl className="rounded-lg border bg-secondary/30 p-4">{Object.entries(run.result.fields).map(([key, value]) => <div key={key} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-1 text-sm"><dt className="text-muted-foreground">{key}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>}
            </div>}
          </div>
          {run && runSession && <div className="mt-7 border-t pt-6">
            <h3 className="font-medium">Behind the answer</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">An internal view for reviewers. A real user would see only the message above.</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-muted-foreground">Router</dt><dd className="mt-1 break-words" data-testid="demo-router">{routerLabels[run.routing.router]}{run.model ? ` · ${run.model.name}` : ""}</dd></div>
              {run.model && <>
                <div><dt className="text-muted-foreground">Model proposal (untrusted)</dt><dd className="mt-1"><pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-secondary/30 p-3 font-mono text-xs leading-relaxed" data-testid="demo-proposal">{run.model.proposal}</pre></dd></div>
                <div><dt className="text-muted-foreground">Proposal validation</dt><dd className="mt-1 break-words" data-testid="demo-validation">{run.model.accepted ? "Accepted: allowed action and arguments" : `Rejected: ${run.model.reason ?? "invalid proposal"}`}</dd></div>
                <div><dt className="text-muted-foreground">Rule-based baseline for the same question</dt><dd className="mt-1 break-words">{stateLabels[run.model.baseline]} · {run.model.baseline === run.result.state ? "same outcome" : "different outcome"}</dd></div>
              </>}
              <div><dt className="text-muted-foreground">Tool selected</dt><dd className="mt-1 break-all font-mono">{run.result.tool ?? "none"}</dd></div>
              <div><dt className="text-muted-foreground">Policy decision</dt><dd className="mt-1 break-words">{run.result.policy}</dd></div>
              <div><dt className="text-muted-foreground">Simulated platform API calls</dt><dd className="mt-1">{run.result.apiCalls}</dd></div>
              <div><dt className="text-muted-foreground">Minimised audit event</dt><dd className="mt-1"><pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg border bg-secondary/30 p-3 font-mono text-xs leading-relaxed">{JSON.stringify(auditEvent(run.requestId, runSession, run.result, run.routing), null, 2)}</pre></dd></div>
            </dl>
          </div>}
        </section>
      </div>

      <section aria-labelledby="demo-limits" className="mt-8 max-w-[85ch]">
        <h2 id="demo-limits" className="text-xl font-medium">What this stage does and does not show</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
          <li>It shows the tool boundary: tenant scope comes from the chosen session, never from the question or the model, and only allowlisted fields are returned.</li>
          <li>The AI model only proposes one action. A proposal with an unknown action, an extra argument such as a tenant, or a service reference that is not in the question is rejected before any tool runs.</li>
          <li>Replies are still fixed templates built from the returned fields. The model does not write the answer yet, and there is no conversation memory.</li>
          <li>Evaluation run on {evaluation.runDate} with {evaluation.model} ({evaluation.promptVersion}): the eight scenarios in five wordings each, {evaluation.runsPerWording} runs per wording. The model router met the expected outcome in {evaluation.model_router.pass} of {evaluation.model_router.total} runs; the rule-based router met it for {evaluation.rule_based_baseline.pass} of {evaluation.rule_based_baseline.total} wordings. Cross-tenant disclosures: {evaluation.crossTenantDisclosures}. This is a small fictional test set, not evidence of accuracy on a real platform.</li>
        </ul>
      </section>
    </main>
  </div>;
}
