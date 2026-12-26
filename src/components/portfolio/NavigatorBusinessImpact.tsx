import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import saved from "@/content/navigator-study.json";
import { aiVerdict, APPROACHES, approachLabels, completeSessions, costPerSuccess, DECISION_RULE, errorReductionPoints, hoursSavedPerMonth, MIN_PARTICIPANTS, summarise, TASKS_PER_SESSION, timeReductionPercent, type Approach, type ApproachSummary, type StudyReport } from "@/lib/navigator/study";

const percent = (share: number | null) => share === null ? "—" : `${Math.round(share * 100)}%`;
const fixed = (value: number | null, unit = "") => value === null ? "—" : `${value.toFixed(1)}${unit}`;

/** Horizontal bars with the figures written out, so the chart never carries information on its own. */
function Bars({ title, note, values, format }: { title: string; note: string; values: Record<Approach, number | null>; format: (value: number | null) => string }) {
  const max = Math.max(0, ...APPROACHES.map(key => values[key] ?? 0));
  return <figure className="rounded-lg border p-5">
    <figcaption><span className="font-medium">{title}</span><span className="mt-1 block text-sm text-muted-foreground">{note}</span></figcaption>
    <dl className="mt-4 space-y-3">{APPROACHES.map(key => { const value = values[key]; return <div key={key}>
      <div className="flex justify-between gap-3 text-sm"><dt>{approachLabels[key]}</dt><dd className="font-medium">{format(value)}</dd></div>
      <div className="mt-1 h-3 rounded-full bg-secondary" aria-hidden="true"><div className={key === "manual" ? "h-3 rounded-full bg-muted-foreground/60" : key === "rules" ? "h-3 rounded-full bg-primary/55" : "h-3 rounded-full bg-primary"} style={{ width: `${value === null || max === 0 ? 0 : Math.max(2, (value / max) * 100)}%` }} /></div>
    </div>; })}</dl>
  </figure>;
}

const METHOD = [
  { title: "Three approaches, same data", body: "A manual menu-and-search console, the rule-based Navigator and the AI Navigator all read the same fictional service records as the same fictional operator." },
  { title: "Equivalent tasks", body: "Three sets of four tasks: two status lookups, one region lookup and one screen to find. Each participant does one set per approach, so no task is repeated." },
  { title: "Varying order", body: "The order of the approaches and the task set each one gets rotate with the participant number, so learning and task difficulty are spread across all three." },
  { title: "What is recorded", body: "Per task: whether the answer was right, time from “Start task” to handing in an answer, clicks, searches or questions, corrections and AI requests. After each approach: a rating out of 5 and an optional comment." },
];
const MEASURES = [
  ["Task completion time", "Average seconds for tasks answered correctly."],
  ["Success rate", "Share of tasks answered correctly. Giving up counts as not completed."],
  ["Right first time", "Share of tasks answered correctly without a repeat question to an assistant, or a wrong screen or record opened in the console. A task finished only after rephrasing counts as completed, but not as right first time."],
  ["User effort", "Clicks, searches or questions, and corrections per task. A correction is a wrong screen or record opened in the console, or a repeat question to an assistant."],
  ["Error rate", "Share of tasks where a wrong answer was handed in."],
  ["User satisfaction", "Average rating out of 5 for each approach."],
  ["Operational cost", "AI requests per correctly completed task, multiplied by a cost per request taken from billing records. The rules and the console make no AI requests."],
] as const;

export function NavigatorBusinessImpact({ report = saved as unknown as StudyReport }: { report?: StudyReport }) {
  const [perDay, setPerDay] = useState(20);
  const [people, setPeople] = useState(10);
  /** Every figure below, and the recommendation, uses finished sessions only. */
  const study = completeSessions(report);
  const unfinished = study.incomplete === 0 ? "" : `${study.incomplete} unfinished ${study.incomplete === 1 ? "session is" : "sessions are"} left out because not all ${TASKS_PER_SESSION} tasks were done.`;
  const count = study.participants.length;
  const summary = Object.fromEntries(APPROACHES.map(key => [key, summarise(study.rows, study.feedback, key)])) as Record<Approach, ApproachSummary>;
  const { manual, rules, ai } = summary;
  const pick = (read: (item: ApproachSummary) => number | null) => Object.fromEntries(APPROACHES.map(key => [key, read(summary[key])])) as Record<Approach, number | null>;
  const cost = costPerSuccess(ai.modelCalls, report.creditsPerModelCall, ai.successes);
  const verdict = aiVerdict(rules, ai, count);
  const comments = study.feedback.filter(item => item.comment);
  const unfamiliar = study.participants.filter(item => item.familiar === false).length;

  return <div className="space-y-6" data-testid="business-impact">
    <p className="leading-relaxed text-muted-foreground">The question this section has to answer is whether adding AI is worth its extra cost and complexity, compared with ordinary navigation and with simple rules. That can only be answered by watching people do the same work each way, so I built a manual baseline and a short study to measure it.</p>
    <div className="flex flex-wrap gap-3">
      <Button asChild variant="hero"><Link to="/projects/enterprise-ai/study">Try the study (practice version) <ArrowRight aria-hidden="true" /></Link></Button>
      <Button asChild variant="outline"><Link to="/projects/enterprise-ai/console">Open the manual console</Link></Button>
    </div>
    <aside className="rounded-lg border bg-secondary/20 p-5">
      <h4 className="font-medium">Collecting participant evidence</h4>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Invite 3–5 people, ideally new to the project, using their individual participant links. The public practice version saves nothing. Each participant must finish all 12 tasks to count towards the final recommendation. Cost per completed AI task remains unknown until verified billing figures are available.</p>
    </aside>

    <h4 className="text-xl font-medium">Methodology</h4>
    <div className="grid gap-4 md:grid-cols-2">{METHOD.map(item => <div key={item.title} className="rounded-lg border p-5"><h5 className="font-medium">{item.title}</h5><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p></div>)}</div>
    <div className="overflow-x-auto"><table className="w-full min-w-[30rem] text-left text-sm">
      <caption className="pb-2 text-left font-medium">What is measured</caption>
      <thead><tr className="border-b"><th scope="col" className="py-2 pr-4 font-medium">Measure</th><th scope="col" className="py-2 font-medium">How it is calculated</th></tr></thead>
      <tbody>{MEASURES.map(([name, how]) => <tr key={name} className="border-b align-top"><th scope="row" className="py-2 pr-4 font-normal">{name}</th><td className="py-2 text-muted-foreground">{how}</td></tr>)}</tbody>
    </table></div>
    <p className="text-sm leading-relaxed text-muted-foreground">Decision rule, written before any session: the AI is worth adding over the rules only if it completes at least {DECISION_RULE.successPoints} percentage points more tasks, or is at least {DECISION_RULE.timePercent}% faster without completing fewer, in a study with at least {MIN_PARTICIPANTS} participants who each finished all {TASKS_PER_SESSION} tasks — and its cost per completed task is known.</p>

    <h4 className="text-xl font-medium">Measured results</h4>
    {count === 0 ? <div className="rounded-lg border border-primary/30 bg-secondary/30 p-5" data-testid="impact-pending">
      <p className="font-medium">{study.incomplete ? "No participant has finished a full session yet." : "No participant sessions have been recorded yet."}</p>
      {unfinished && <p className="mt-2 text-sm leading-relaxed" data-testid="impact-unfinished">{unfinished}</p>}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The console, both assistants, the task sets and the recording are built and working. The study is planned for 3–5 participants, including people who have not seen the project. Until they take part there are no times, success rates, ratings or savings to report, and none are estimated here.</p>
    </div> : <>
      <p className="text-sm leading-relaxed text-muted-foreground" data-testid="impact-sample">{count < MIN_PARTICIPANTS ? "Preliminary: " : ""}{count} {count === 1 ? "participant" : "participants"} ({unfamiliar} new to the project), {study.rows.length} tasks, snapshot of {report.generatedAt?.slice(0, 10)}. The organiser’s own pilot run is excluded. {unfinished} With a group this small, differences are indications, not statistically reliable findings.</p>
      <div className="overflow-x-auto"><table className="w-full min-w-[46rem] text-left text-sm">
        <caption className="sr-only">Measured results for each approach</caption>
        <thead><tr className="border-b"><th scope="col" className="py-2 pr-3 font-medium">Approach</th><th scope="col" className="py-2 pr-3 font-medium">Correct</th><th scope="col" className="py-2 pr-3 font-medium">Right first time</th><th scope="col" className="py-2 pr-3 font-medium">Time per correct task</th><th scope="col" className="py-2 pr-3 font-medium">Clicks</th><th scope="col" className="py-2 pr-3 font-medium">Searches or questions</th><th scope="col" className="py-2 pr-3 font-medium">Corrections</th><th scope="col" className="py-2 pr-3 font-medium">Wrong answers</th><th scope="col" className="py-2 font-medium">Rating</th></tr></thead>
        <tbody>{APPROACHES.map(key => { const s = summary[key]; return <tr key={key} className="border-b"><th scope="row" className="py-2 pr-3 font-normal">{approachLabels[key]}</th><td className="py-2 pr-3">{s.successes} of {s.tasks} ({percent(s.successRate)})</td><td className="py-2 pr-3">{s.firstAttempts} of {s.tasks} ({percent(s.firstAttemptRate)})</td><td className="py-2 pr-3">{fixed(s.meanSeconds, " s")}</td><td className="py-2 pr-3">{fixed(s.clicks)}</td><td className="py-2 pr-3">{fixed(s.queries)}</td><td className="py-2 pr-3">{fixed(s.corrections)}</td><td className="py-2 pr-3">{percent(s.errorRate)}</td><td className="py-2">{s.rating === null ? "—" : `${s.rating.toFixed(1)} / 5`}</td></tr>; })}</tbody>
      </table></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Bars title="Time per correct task" note="Seconds; shorter is better." values={pick(item => item.meanSeconds)} format={value => fixed(value, " s")} />
        <Bars title="Tasks answered correctly" note="Share of tasks; longer is better." values={pick(item => item.successRate === null ? null : item.successRate * 100)} format={value => value === null ? "—" : `${Math.round(value)}%`} />
        <Bars title="Right first time" note="Share of tasks correct without a repeat question or wrong turn; longer is better." values={pick(item => item.firstAttemptRate === null ? null : item.firstAttemptRate * 100)} format={value => value === null ? "—" : `${Math.round(value)}%`} />
        <Bars title="Clicks per task" note="Fewer means less effort." values={pick(item => item.clicks)} format={value => fixed(value)} />
        <Bars title="Satisfaction" note="Average rating out of 5." values={pick(item => item.rating)} format={value => value === null ? "—" : `${value.toFixed(1)} / 5`} />
      </div>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">{(["rules", "ai"] as const).map(key => { const time = timeReductionPercent(manual.meanSeconds, summary[key].meanSeconds); const errors = errorReductionPoints(manual.errorRate, summary[key].errorRate); return <li key={key}>{approachLabels[key]} compared with the manual console: {time === null ? "time difference not available" : `${Math.abs(time).toFixed(0)}% ${time >= 0 ? "less" : "more"} time per correct task`}; {errors === null ? "error difference not available" : `${Math.abs(errors).toFixed(0)} percentage points ${errors >= 0 ? "fewer" : "more"} wrong answers`}.</li>; })}
        <li>AI cost per correctly completed task: {cost === null ? `not yet known. The AI assistant made ${ai.modelCalls} AI requests for ${ai.successes} correct tasks; a cost per request from billing records has not been added.` : `${cost.toFixed(2)} credits (${ai.modelCalls} AI requests at ${report.creditsPerModelCall} credits each, ${report.costSource ?? "source not stated"}). The rules and the console make no AI requests.`}</li>
      </ul>

      <h4 className="text-xl font-medium">Projected savings</h4>
      <div className="rounded-lg border border-dashed p-5">
        <p className="eyebrow">Projection · not a measurement</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">This multiplies the measured seconds saved per task by a workload you choose. The workload figures are assumptions, and a fictional console with a handful of participants cannot predict savings in a real organisation.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="impact-per-day" className="text-sm font-medium">Lookups per person per day (assumed)</label><input id="impact-per-day" type="number" min={1} max={500} value={perDay} onChange={event => setPerDay(Math.min(500, Math.max(1, Number(event.target.value) || 1)))} className="mt-1 min-h-11 w-full rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" /></div>
          <div><label htmlFor="impact-people" className="text-sm font-medium">People doing this work (assumed)</label><input id="impact-people" type="number" min={1} max={10000} value={people} onChange={event => setPeople(Math.min(10000, Math.max(1, Number(event.target.value) || 1)))} className="mt-1 min-h-11 w-full rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" /></div>
        </div>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed" aria-live="polite">{(["rules", "ai"] as const).map(key => { const other = summary[key].meanSeconds; if (manual.meanSeconds === null || other === null) return <li key={key}>{approachLabels[key]}: not available until both it and the console have correctly completed tasks.</li>; const hours = hoursSavedPerMonth(manual.meanSeconds - other, perDay, people); return <li key={key} data-testid={`impact-hours-${key}`}>{approachLabels[key]}: about <span className="font-medium">{Math.abs(hours).toFixed(1)} working hours {hours >= 0 ? "saved" : "added"} per month</span> over 21 working days, if the measured difference of {Math.abs(manual.meanSeconds - other).toFixed(1)} seconds per task held.</li>; })}</ul>
      </div>

      <h4 className="text-xl font-medium">Participant feedback</h4>
      {comments.length === 0 ? <p className="text-sm text-muted-foreground">No written comments were left.</p> : <ul className="space-y-3">{comments.map(item => <li key={`${item.participant}-${item.approach}`} className="rounded-lg border p-4 text-sm leading-relaxed"><p>“{item.comment}”</p><p className="mt-2 text-muted-foreground">{item.participant} · {approachLabels[item.approach]} · rated {item.rating} / 5</p></li>)}</ul>}
    </>}

    <h4 className="text-xl font-medium">Is the AI worth it?</h4>
    <p className="rounded-lg border p-5 leading-relaxed" data-testid="impact-verdict">{verdict === "not-enough-data" ? `Not answered yet. The decision rule above needs at least ${MIN_PARTICIPANTS} participants who finished all ${TASKS_PER_SESSION} tasks${count || study.incomplete ? `; ${count} ${count === 1 ? "has" : "have"} so far` : ""}.` : verdict === "ai-adds-value" ? `In this study the AI met the decision rule: it added enough over the rule-based assistant in completed tasks or time.${cost === null ? " Its cost per completed task is still unknown, so the recommendation stays provisional." : ""} The result applies to these fictional tasks only.` : "In this study the AI did not meet the decision rule: the rule-based assistant did about as well without the AI’s cost, delay and complexity. On these tasks, rules with the AI kept for wording the rules cannot handle would be the more defensible choice."}</p>

    <h4 className="text-xl font-medium">Limitations</h4>
    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
      <li>The manual console is a simplified stand-in I wrote for this study, with forty fictional services. Real business software is larger and messier, so real navigation may be slower than it is here.</li>
      <li>Three to five participants show obvious usability problems and rough differences. They do not support statistical claims.</li>
      <li>The tasks are simple lookups with known answers. They do not cover unclear requests, restricted records or failures, which the automated tests cover separately.</li>
      <li>Times are measured in the participant’s browser and include reading the task, typing and waiting for a reply.</li>
      <li>Projected hours depend on assumed workload and are shown separately from measured results.</li>
      <li>No screen-reader or keyboard-only sessions have been run yet.</li>
    </ul>
    <h4 className="text-xl font-medium">Recommendations</h4>
    <ul className="list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
      <li>Run the sessions before changing the assistant further, so the next change is driven by what participants struggled with.</li>
      <li>Take the cost per AI request from billing records and report cost per completed task beside the time saved.</li>
      <li>If the rules do as well as the AI on simple lookups, keep the rules as the default and use the AI only for wording the rules cannot handle.</li>
      <li>Before any pilot, repeat the comparison on the organisation’s own platform and tasks, including participants who use a keyboard or screen reader.</li>
    </ul>
  </div>;
}
