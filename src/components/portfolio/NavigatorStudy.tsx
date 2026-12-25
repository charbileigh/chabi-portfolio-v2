import { useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import type { Outcome } from "@/lib/navigator/engine";
import { completeReference, emptyReference, prepareReference } from "@/lib/navigator/conversation";
import { approachLabels, expectedOpens, isCorrect, planFor, STUDY_SESSION, summarise, type Approach, type StudyTask, type TaskRow } from "@/lib/navigator/study";
import { ManualConsole } from "./ManualConsole";
import { NavigatorPage } from "./NavigatorPage";

type Reply = { router?: string; proposal?: string | null; outcome?: Outcome; answer?: { source: string; draft: string | null } };
type Turn = { question: string; outcome: Outcome | null };
const instructions: Record<Approach, string> = {
  manual: "Use the menu and the search box of this console, as you would in ordinary business software.",
  rules: "Type your question in your own words. This assistant follows fixed rules and does not use an AI model.",
  ai: "Type your question in your own words. This assistant uses an AI model to understand the question.",
};

/** The assistant side of the study. Both assistants answer from the server as the same fictional operator, so only the router differs. */
function StudyAssistant({ approach, onQuery }: { approach: "rules" | "ai"; onQuery: (modelCalls: number) => void }) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState(false);
  const memory = useRef(emptyReference());
  const runId = useRef("");
  const count = useRef(0);
  async function ask(event: FormEvent) {
    event.preventDefault();
    const text = question.trim().slice(0, 300);
    if (!text || pending) return;
    setPending(true);
    setQuestion("");
    const before = memory.current;
    memory.current = prepareReference(before, text);
    count.current += 1;
    let reply: Reply | null = null;
    try {
      const response = await fetch("/api/public/navigator", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text, sessionId: STUDY_SESSION, apiAvailable: true, router: approach === "ai" ? "model" : "rules", needsChoice: before.needsChoice, ...(before.resolved ? { previousReference: before.resolved } : {}), runId: (runId.current ||= crypto.randomUUID()), requestId: `REQ-DEMO-${String(900 + count.current)}` }) });
      reply = response.ok ? await response.json() as Reply : null;
    } catch { reply = null; }
    if (reply?.outcome) memory.current = completeReference(memory.current, reply.outcome);
    /** AI requests actually made for this question: one to choose the action, and one more when it also chose the answer format. */
    onQuery(reply?.router === "model" && reply.proposal ? 1 + (reply.answer?.source === "model" || reply.answer?.draft ? 1 : 0) : 0);
    setTurns(previous => [...previous, { question: text, outcome: reply?.outcome ?? null }]);
    setPending(false);
  }
  return <div className="min-w-0 rounded-xl border bg-card p-4 md:p-6" data-testid="study-assistant">
    <form onSubmit={ask} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div><label htmlFor="study-question" className="text-sm font-medium">Your question</label><input id="study-question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={300} autoComplete="off" className="mt-1 min-h-11 w-full min-w-0 rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" /></div>
      <Button type="submit" className="min-h-11 self-end" disabled={pending}>Ask</Button>
    </form>
    <div role="log" aria-live="polite" aria-label="Assistant replies" className="mt-4 space-y-4">
      {turns.map((turn, index) => <div key={index} className="space-y-2">
        <p className="ml-auto w-fit max-w-[85%] break-words rounded-lg bg-secondary px-4 py-2 text-sm"><span className="sr-only">You asked: </span>{turn.question}</p>
        <div className="rounded-lg border p-3 text-sm leading-relaxed">
          <p data-testid="study-reply">{turn.outcome?.message ?? "The assistant could not be reached. Try again."}</p>
          {turn.outcome?.destination && <p className="mt-2">Screen: <span className="font-medium">{turn.outcome.destination.label}</span></p>}
        </div>
      </div>)}
      {pending && <p className="text-sm text-muted-foreground">Working on it…</p>}
    </div>
  </div>;
}

type Phase = { name: "intro" } | { name: "block"; block: number } | { name: "ready"; block: number; task: number } | { name: "task"; block: number; task: number } | { name: "rate"; block: number } | { name: "done" };

export function NavigatorStudy({ code }: { code?: string }) {
  const [phase, setPhase] = useState<Phase>({ name: "intro" });
  const [familiar, setFamiliar] = useState<boolean | null>(null);
  const [participant, setParticipant] = useState<{ id: string; planIndex: number } | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<TaskRow[]>([]);
  const [answer, setAnswer] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const counters = useRef({ started: 0, clicks: 0, queries: 0, corrections: 0, modelCalls: 0 });
  const plan = planFor(participant?.planIndex ?? 0);
  const saved = Boolean(code && participant);
  const post = async (body: Record<string, unknown>) => {
    try { const response = await fetch("/api/public/navigator-study", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, code }) }); return { ok: response.ok, body: await response.json() as Record<string, unknown> }; }
    catch { return { ok: false, body: {} as Record<string, unknown> }; }
  };

  async function start() {
    if (familiar === null) { setNotice("Please answer the question above first."); return; }
    setNotice("");
    if (code) {
      setBusy(true);
      const result = await post({ action: "start", familiar });
      setBusy(false);
      if (!result.ok) { setNotice(typeof result.body["error"] === "string" ? result.body["error"] : "The study could not be started. Try again."); return; }
      if (Array.isArray(result.body["recorded"]) && result.body["recorded"].length >= 12) { setNotice("This study link has already been completed, so it cannot be started again. You can still try the practice version without a link."); return; }
      setParticipant({ id: String(result.body["participant"]), planIndex: Number(result.body["planIndex"]) });
    }
    setPhase({ name: "block", block: 0 });
  }
  function begin(block: number, task: number) {
    counters.current = { started: performance.now(), clicks: 0, queries: 0, corrections: 0, modelCalls: 0 };
    setAnswer("");
    setPhase({ name: "task", block, task });
  }
  async function finish(block: number, index: number, task: StudyTask, approach: Approach, given: string | null) {
    const c = counters.current;
    const row: TaskRow = { participant: participant?.id ?? "practice", approach, taskId: task.id, success: isCorrect(task.id, given), gaveUp: given === null, elapsedMs: Math.round(performance.now() - c.started), clicks: c.clicks, queries: c.queries, corrections: approach === "manual" ? c.corrections : Math.max(0, c.queries - 1), modelCalls: c.modelCalls };
    setRows(previous => [...previous, row]);
    if (saved) {
      setBusy(true);
      const result = await post({ action: "task", approach, taskId: task.id, answer: given, elapsedMs: Math.min(row.elapsedMs, 1800000), clicks: Math.min(row.clicks, 1000), queries: Math.min(row.queries, 200), corrections: Math.min(row.corrections, 200), modelCalls: Math.min(row.modelCalls, 400) });
      setBusy(false);
      setNotice(result.ok ? "" : "That result could not be saved. Please tell the organiser; you can carry on.");
    }
    setPhase(index + 1 < (plan[block]?.tasks.length ?? 0) ? { name: "ready", block, task: index + 1 } : { name: "rate", block });
  }
  async function rate(block: number, approach: Approach) {
    if (!rating) { setNotice("Please choose a rating."); return; }
    setNotice("");
    if (saved) { setBusy(true); const result = await post({ action: "feedback", approach, rating, ...(comment.trim() ? { comment: comment.trim().slice(0, 300) } : {}) }); setBusy(false); if (!result.ok) setNotice("That rating could not be saved. Please tell the organiser."); }
    setRating(0); setComment("");
    setPhase(block + 1 < plan.length ? { name: "block", block: block + 1 } : { name: "done" });
  }

  const block = "block" in phase ? plan[phase.block] : undefined;
  const task = phase.name === "task" || phase.name === "ready" ? block?.tasks[phase.task] : undefined;
  const total = plan.reduce((sum, item) => sum + item.tasks.length, 0);

  return <NavigatorPage mainId="navigator-study" skipLabel="Skip to the study" back={{ to: "/projects/enterprise-ai", label: "Back to the case study" }} eyebrow="Enterprise AI Navigator · Usability study" title="Three ways to find the same answer" lead="Twelve short tasks: four with an ordinary menu-and-search console, four with a rule-based assistant and four with an AI assistant. It takes about ten minutes." badge={code ? "Invited session · results are saved" : "Practice version · nothing is saved"} compact={phase.name !== "intro"}>
    <div className="mt-8" aria-live="polite">
      {notice && <p role="alert" className="mb-4 rounded-lg border border-primary/40 bg-secondary/50 p-4 text-sm leading-relaxed">{notice}</p>}

      {phase.name === "intro" && <section aria-labelledby="study-intro" className="max-w-3xl rounded-xl border bg-card p-5 md:p-8">
        <h2 id="study-intro" className="text-2xl font-medium">Before you start</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
          <li>The tools are being tested, not you. There are no trick questions, and you can give up on any task.</li>
          <li>Each task is timed from the moment you press “Start task” until you hand in an answer.</li>
          <li>All services and organisations are fictional.</li>
          <li>{code ? "Saved for each task: the approach, whether the answer was right, the time taken, and how many clicks, questions and corrections it took. You are recorded only as a participant number. Your name, email address and the questions you type are not saved with the study results." : "This is the practice version, so no result is saved. Organisers send invited participants their own link."}</li>
          <li>Questions you type to the assistants are sent to this site’s server, and with the AI assistant to an AI model, to produce the answer.</li>
        </ul>
        <fieldset className="mt-6">
          <legend className="font-medium">Had you seen or used Enterprise AI Navigator before today?</legend>
          <div className="mt-3 flex flex-wrap gap-2">{([[true, "Yes"], [false, "No"]] as const).map(([value, label]) => <label key={label} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary"><input type="radio" name="familiar" checked={familiar === value} onChange={() => setFamiliar(value)} className="size-4 accent-(--primary)" />{label}</label>)}</div>
        </fieldset>
        <Button type="button" variant="hero" size="lg" className="mt-6" disabled={busy} onClick={() => void start()}>Start the study</Button>
      </section>}

      {phase.name === "block" && block && <section aria-labelledby="study-block" className="max-w-3xl rounded-xl border bg-card p-5 md:p-8">
        <p className="eyebrow">Part {phase.block + 1} of {plan.length}</p>
        <h2 id="study-block" className="mt-3 text-2xl font-medium">{approachLabels[block.approach]}</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{instructions[block.approach]} You will get {block.tasks.length} tasks.</p>
        <Button type="button" variant="hero" size="lg" className="mt-6" onClick={() => setPhase({ name: "ready", block: phase.block, task: 0 })}>Continue</Button>
      </section>}

      {phase.name === "ready" && block && <section aria-labelledby="study-ready" className="max-w-3xl rounded-xl border bg-card p-5 md:p-8">
        <p className="eyebrow">{approachLabels[block.approach]} · Task {phase.task + 1} of {block.tasks.length}</p>
        <h2 id="study-ready" className="mt-3 text-2xl font-medium">Ready for the next task?</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">The task appears, and the timer starts, when you press the button.</p>
        <Button type="button" variant="hero" size="lg" className="mt-6" disabled={busy} onClick={() => begin(phase.block, phase.task)}>Start task</Button>
      </section>}

      {phase.name === "task" && block && task && <section aria-labelledby="study-task">
        <div className="rounded-xl border border-primary/30 bg-secondary/40 p-5">
          <p className="eyebrow">{approachLabels[block.approach]} · Task {phase.task + 1} of {block.tasks.length}</p>
          <h2 id="study-task" className="mt-2 text-xl font-medium leading-snug" data-testid="study-task">{task.prompt}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{instructions[block.approach]}</p>
        </div>
        <div className="mt-4" onClickCapture={() => { counters.current.clicks += 1; }}>
          {block.approach === "manual"
            ? <ManualConsole key={task.id} onQuery={() => { counters.current.queries += 1; }} onOpen={key => { if (!expectedOpens(task).includes(key)) counters.current.corrections += 1; }} />
            : <StudyAssistant key={task.id} approach={block.approach} onQuery={calls => { counters.current.queries += 1; counters.current.modelCalls += calls; }} />}
        </div>
        <form className="mt-4 rounded-xl border bg-card p-5" onSubmit={event => { event.preventDefault(); if (answer) void finish(phase.block, phase.task, task, block.approach, answer); }}>
          <fieldset>
            <legend className="font-medium">{task.question}</legend>
            <div className="mt-3 flex flex-wrap gap-2">{task.options.map(option => <label key={option} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-sm has-checked:border-primary has-checked:bg-secondary"><input type="radio" name="study-answer" value={option} checked={answer === option} onChange={() => setAnswer(option)} className="size-4 accent-(--primary)" />{option}</label>)}</div>
          </fieldset>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="submit" className="min-h-11" disabled={!answer || busy}>Hand in answer</Button>
            <Button type="button" variant="outline" className="min-h-11" disabled={busy} onClick={() => void finish(phase.block, phase.task, task, block.approach, null)}>I can’t find it</Button>
          </div>
        </form>
      </section>}

      {phase.name === "rate" && block && <section aria-labelledby="study-rate" className="max-w-3xl rounded-xl border bg-card p-5 md:p-8">
        <p className="eyebrow">Part {phase.block + 1} of {plan.length} finished</p>
        <h2 id="study-rate" className="mt-3 text-2xl font-medium">How was the {approachLabels[block.approach].toLowerCase()}?</h2>
        <fieldset className="mt-5">
          <legend className="font-medium">Your rating, from 1 (poor) to 5 (excellent)</legend>
          <div className="mt-3 flex flex-wrap gap-2">{[1, 2, 3, 4, 5].map(value => <label key={value} className="flex size-11 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"><input type="radio" name="study-rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" aria-label={`${value} out of 5`} />{value}</label>)}</div>
        </fieldset>
        <label htmlFor="study-comment" className="mt-5 block font-medium">Anything you liked or found difficult? (optional)</label>
        <textarea id="study-comment" value={comment} onChange={event => setComment(event.target.value)} maxLength={300} rows={3} className="mt-2 w-full rounded-md border bg-background p-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
        <p className="mt-1 text-sm text-muted-foreground">{saved ? "Your comment may be quoted in the published findings under your participant number. Please don’t include personal details." : "Practice version: not saved."}</p>
        <Button type="button" variant="hero" size="lg" className="mt-5" disabled={busy} onClick={() => void rate(phase.block, block.approach)}>Continue</Button>
      </section>}

      {phase.name === "done" && <section aria-labelledby="study-done" className="rounded-xl border bg-card p-5 md:p-8">
        <h2 id="study-done" className="text-2xl font-medium">Thank you — that’s everything</h2>
        <p className="mt-3 max-w-[70ch] leading-relaxed text-muted-foreground">{saved ? `Your results were saved as participant ${participant?.id}.` : "This was the practice version, so nothing was saved."} Here is how your own session went ({rows.length} of {total} tasks).</p>
        <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="sr-only">Your results for each approach</caption>
          <thead><tr className="border-b"><th scope="col" className="py-2 pr-3 font-medium">Approach</th><th scope="col" className="py-2 pr-3 font-medium">Correct</th><th scope="col" className="py-2 pr-3 font-medium">Right first time</th><th scope="col" className="py-2 pr-3 font-medium">Average time</th><th scope="col" className="py-2 pr-3 font-medium">Clicks per task</th><th scope="col" className="py-2 font-medium">Searches or questions</th></tr></thead>
          <tbody>{plan.map(item => { const s = summarise(rows, [], item.approach); return <tr key={item.approach} className="border-b"><th scope="row" className="py-2 pr-3 font-normal">{approachLabels[item.approach]}</th><td className="py-2 pr-3">{s.successes} of {s.tasks}</td><td className="py-2 pr-3" data-testid={`study-first-${item.approach}`}>{s.firstAttempts} of {s.tasks}</td><td className="py-2 pr-3">{s.meanSeconds === null ? "—" : `${s.meanSeconds.toFixed(1)} s`}</td><td className="py-2 pr-3">{s.clicks?.toFixed(1) ?? "—"}</td><td className="py-2">{s.queries?.toFixed(1) ?? "—"}</td></tr>; })}</tbody>
        </table></div>
        <p className="mt-5"><Link to="/projects/enterprise-ai" className="font-medium text-primary link-underline">Back to the case study</Link></p>
      </section>}
    </div>
  </NavigatorPage>;
}
