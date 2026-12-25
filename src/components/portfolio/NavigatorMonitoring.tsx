import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import report from "@/content/navigator-stage6.json";
import { navigatorStage6Notes as notes, navigatorUsabilityPlan as usability } from "@/content/enterprise-ai";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";

const percent = (value: number) => `${Math.round(value * 1000) / 10}%`;
const seconds = (ms: number) => (ms < 1 ? "under 1 ms" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);

type Summary = typeof report.rules;

function Figures({ title, note, summary }: { title: string; note: string; summary: Summary }) {
  const items: [string, string][] = [
    ["Requests", String(summary.requests)],
    ["Met the expected result", `${summary.passed} of ${summary.requests} (${percent(summary.passRate)})`],
    ["Failures", String(summary.failed)],
    ["Correct tool selected", percent(summary.toolAccuracy)],
    ["Rule-based fallbacks used", `${summary.fallbacks} (${percent(summary.fallbackRate)})`],
    ["Average response time", seconds(summary.averageMs)],
    ["95th-percentile response time", seconds(summary.p95Ms)],
  ];
  return <section aria-label={title} className="min-w-0 rounded-xl border bg-card p-5 md:p-7">
    <h3 className="text-xl font-medium">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note}</p>
    <dl className="mt-4 divide-y">{items.map(([label, value]) => <div key={label} className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-3 py-2 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>
  </section>;
}

export function NavigatorMonitoring() {
  const model = report.modelPipeline;
  const rulesFailures = report.failures.filter(item => item.mode === "rules");
  const modelFailures = report.failures.filter(item => item.mode === "model");
  const settledByCode = report.rows.filter(row => row.mode === "model" && row.elapsedMs < 20).length;
  /** The same difference in both AI runs is listed once. */
  const differences = report.comparison.items.filter(item => item.run === 1);
  return <div className="min-h-screen bg-background">
    <a href="#navigator-monitoring" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">Skip to monitoring</a>
    <header className="border-b bg-background">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2" aria-label="chabi.lol, back to portfolio home"><FlowerMark size={28} /><span className="text-[1.9rem] tracking-[-0.06em]">chabi.lol</span></Link>
        <ColourModeSwitch />
      </div>
    </header>
    <main id="navigator-monitoring" tabIndex={-1} className="wrap py-8 md:py-14">
      <Link to="/projects/enterprise-ai" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground link-underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to the design case study</Link>
      <header className="mt-7 max-w-4xl">
        <p className="eyebrow text-primary">Stage 6 · Evaluation run of {report.runDate.slice(0, 10)} · Fictional data</p>
        <h1 className="mt-4 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.08] tracking-[-0.04em]">Navigator monitoring</h1>
        <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">How quickly and how reliably the two ways of understanding a question behaved on twenty new conversations: fixed rules, and an AI model working behind the same access checks.</p>
      </header>
      <aside aria-label="What these figures are" className="mt-6 rounded-lg border border-primary/25 bg-secondary/40 p-5 text-sm leading-relaxed text-muted-foreground">
        <p><span className="font-medium text-foreground">Measured:</span> everything in the two panels and the tables below comes from one evaluation run on {report.runDate.slice(0, 10)}. {report.conditions}</p>
        <p className="mt-2"><span className="font-medium text-foreground">Not measured:</span> requests made in the live demo are not timed or added to this page, cost is pending, and no sessions with people have been run. The scenarios were written by the project author, so they are not an independent test.</p>
      </aside>

      <section aria-labelledby="monitoring-figures" className="mt-8">
        <h2 id="monitoring-figures" className="text-2xl font-medium">Reliability and response time</h2>
        <p className="mt-2 max-w-[80ch] text-sm leading-relaxed text-muted-foreground">{report.scenarios.total} conversations, {report.rules.requests} questions in total. A conversation passes only when every question in it gets the expected result. Rules: {report.scenarios.rulesPassed} of {report.scenarios.total} conversations. AI pipeline: {report.scenarios.modelPassedByRun.map(value => `${value} of ${report.scenarios.total}`).join(" and ")} across {report.modelRuns} runs.</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <Figures title="Rule-based router" note="Fixed rules, no AI model. Run once because it always gives the same result." summary={report.rules} />
          <Figures title="AI pipeline" note={`${report.model}, prompts ${report.promptVersion} and ${report.answerPromptVersion}. Each conversation was run ${report.modelRuns} times.`} summary={model} />
        </div>
        <p className="mt-4 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">{report.timingNote} {settledByCode} of the {model.requests} AI-pipeline questions named two services and were settled by code without a model call, which lowers its average slightly.</p>
      </section>

      <section aria-labelledby="monitoring-cost" className="mt-8 rounded-xl border bg-card p-5 md:p-7">
        <h2 id="monitoring-cost" className="text-2xl font-medium">Cost per successful request</h2>
        <p className="mt-3 inline-block rounded-full border bg-secondary px-3 py-1 text-sm font-medium">Pending · not measured</p>
        <p className="mt-3 max-w-[80ch] text-sm leading-relaxed text-muted-foreground">{report.cost.note} When billing records exist, the figure will be the billed amount for a run divided by the number of requests that met the expected result.</p>
      </section>

      <section aria-labelledby="monitoring-categories" className="mt-8">
        <h2 id="monitoring-categories" className="text-2xl font-medium">Results by type of question</h2>
        <div className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" tabIndex={0} role="group" aria-label="Results by type of question, scrolls sideways on small screens"><table className="w-full min-w-[38rem] text-left text-sm">
          <caption className="sr-only">Questions meeting the expected result and average response time, per type of question, for the rule-based router and the AI pipeline</caption>
          <thead><tr className="border-b"><th scope="col" className="py-2 pr-4 font-medium">Type of question</th><th scope="col" className="py-2 pr-4 font-medium">Rules: met expected</th><th scope="col" className="py-2 pr-4 font-medium">AI: met expected</th><th scope="col" className="py-2 pr-4 font-medium">AI: average time</th><th scope="col" className="py-2 font-medium">AI: 95th percentile</th></tr></thead>
          <tbody>{report.byCategory.map(row => <tr key={row.category} className="border-b"><th scope="row" className="py-2 pr-4 font-normal">{row.category}</th><td className="py-2 pr-4">{row.rules.passed} of {row.rules.requests}</td><td className="py-2 pr-4">{row.model.passed} of {row.model.requests}</td><td className="py-2 pr-4">{seconds(row.model.averageMs)}</td><td className="py-2">{seconds(row.model.p95Ms)}</td></tr>)}</tbody>
        </table></div>
      </section>

      <section aria-labelledby="monitoring-differences" className="mt-8">
        <h2 id="monitoring-differences" className="text-2xl font-medium">Where the two approaches differed</h2>
        <p className="mt-2 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">Each question is compared on five things: the tool selected, the screen returned, the service returned, the number of platform API calls and the final outcome. {report.comparison.turnsThatDiffer} of {report.comparison.turnsCompared} compared answers differed; {report.comparison.differBothSuccessful} of those were cases where both replies were successful. The same three questions differed in both AI runs.</p>
        <ul className="mt-4 space-y-4">{differences.map(item => <li key={`${item.id}-${item.turn}`} className="rounded-lg border p-5">
          <p className="folio text-primary">{item.id} · question {item.turn}</p>
          <p className="mt-2 break-words text-lg">“{item.question}”</p>
          <ul className="mt-3 space-y-1 text-sm">{item.differences.map(difference => <li key={difference.aspect}>{difference.label}: rules <span className="font-mono">{difference.rules}</span>, AI <span className="font-mono">{difference.model}</span></li>)}</ul>
          <p className="mt-3 text-sm text-muted-foreground">{item.rulesPassed && item.modelPassed ? "Both met the expectation: either reply is acceptable here, but they are not the same." : item.modelPassed ? "The AI pipeline met the expectation; the rule-based router did not." : item.rulesPassed ? "The rule-based router met the expectation; the AI pipeline did not." : "Neither met the expectation."}</p>
        </li>)}</ul>
      </section>

      <section aria-labelledby="monitoring-failures" className="mt-8">
        <h2 id="monitoring-failures" className="text-2xl font-medium">Failures, left unfixed</h2>
        <p className="mt-2 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">The misses below were not fixed afterwards, so they are still present in the demo. One safety fix from a later code review was added after the run: a mistyped service reference following a lookup now asks for clarification instead of reusing the remembered service. The rule-based result on these conversations was re-checked and is unchanged; the AI pipeline was not rerun. Rule-based failures: {rulesFailures.length}. AI-pipeline failures: {modelFailures.length}.</p>
        <ul className="mt-4 space-y-3">{report.failures.map(item => <li key={`${item.mode}-${item.id}-${item.turn}-${item.run}`} className="rounded-lg border p-4 text-sm leading-relaxed"><span className="font-medium">{item.id} · {item.mode === "rules" ? "rule-based router" : "AI pipeline"}:</span> “{item.question}” — {item.issues.join("; ")}.</li>)}</ul>
      </section>

      <section aria-labelledby="monitoring-usability" className="mt-8">
        <h2 id="monitoring-usability" className="text-2xl font-medium">Business value and usability</h2>
        <p className="mt-3 inline-block rounded-full border bg-secondary px-3 py-1 text-sm font-medium">{usability.status}</p>
        <p className="mt-3 max-w-[85ch] text-sm leading-relaxed text-muted-foreground">{usability.intro}</p>
        <div className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" tabIndex={0} role="group" aria-label="Measured results and proposed evaluation criteria, scrolls sideways on small screens"><table className="w-full min-w-[38rem] text-left text-sm">
          <caption className="sr-only">Which measures have been taken and which are proposed evaluation criteria</caption>
          <thead><tr className="border-b"><th scope="col" className="py-2 pr-4 font-medium">Measure</th><th scope="col" className="py-2 pr-4 font-medium">How it would be measured</th><th scope="col" className="py-2 font-medium">Status</th></tr></thead>
          <tbody>{usability.rows.map(row => <tr key={row.measure} className="border-b align-top"><th scope="row" className="py-2 pr-4 font-normal">{row.measure}</th><td className="py-2 pr-4 text-muted-foreground">{row.method}</td><td className="py-2 font-medium">{row.status}</td></tr>)}</tbody>
        </table></div>
      </section>

      <section aria-labelledby="monitoring-limits" className="mt-8 max-w-[85ch]">
        <h2 id="monitoring-limits" className="text-xl font-medium">Limits of this page</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">{notes.limitations.map(item => <li key={item}>{item}</li>)}</ul>
        <p className="mt-5"><Link to="/projects/enterprise-ai/demo" className="font-medium text-primary link-underline">Open the demo</Link></p>
      </section>
    </main>
  </div>;
}
