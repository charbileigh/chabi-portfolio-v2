import report from "@/content/navigator-stage61.json";
export function NavigatorReliabilityResults() {
  const matched = (mode: string) => report.rows.filter(row => row.mode === mode && row.id.startsWith("UN-"));
  const rules = matched("rules"), model = matched("model");
  return <section aria-labelledby="stage61-results" className="mt-6 rounded-xl border border-primary/30 bg-secondary/20 p-5 md:p-7">
    <p className="eyebrow text-primary">Stage 6.1 · {report.runDate.slice(0, 10)} · Author-written checks</p>
    <h2 id="stage61-results" className="mt-3 text-2xl font-medium">Reliability fixes, checked again</h2>
    <p className="mt-3 leading-relaxed text-muted-foreground">Across {report.scenarios.total} fictional conversations, both approaches met the expected result for all {report.rules.requests} questions: rules {report.rules.passed}/{report.rules.requests}, AI pipeline {report.modelPipeline?.passed}/{report.modelPipeline?.requests}, with {report.modelPipeline?.fallbacks} router fallbacks in one AI run. This is a regression check, not independent evidence or a production accuracy estimate.</p>
    <p className="mt-3 text-sm leading-relaxed">On the original Stage 6 questions alone: rules {rules.filter(row => !row.issues.length).length}/{rules.length}, compared with the historical 27/29; AI {model.filter(row => !row.issues.length).length}/{model.length} in this run, compared with historical 58/58 across two runs. The additional 36 questions check the four reported wordings and interrupted service choices. Earlier reports remain unchanged.</p>
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
      <li>Screen requests now take priority, including “Which screen shows the status of a service?” and the previously missed service-overview and user-guide wordings. They return an approved screen with no service lookup.</li>
      <li>A mistyped, incomplete or ambiguous new service reference suspends the earlier one. Screen questions are still allowed; later service follow-ups must wait for an explicit complete choice.</li>
      <li>The check grades tool, screen, service, platform calls, outcome and supported response content. The AI still proposes validated calls, while code enforces screen priority and unresolved-reference safety; some turns need no model call.</li>
    </ul>
    <p className="mt-4 text-sm text-muted-foreground">AI-pipeline decision time in the script averaged {((report.modelPipeline?.averageMs ?? 0) / 1000).toFixed(1)} s, with a {((report.modelPipeline?.p95Ms ?? 0) / 1000).toFixed(1)} s 95th percentile. This excludes live browser transport. Independent reviewer scenarios, verified billing and participant usability results remain pending.</p>
  </section>;
}
