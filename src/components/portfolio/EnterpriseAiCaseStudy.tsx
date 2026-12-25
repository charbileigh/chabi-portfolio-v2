import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { enterpriseAiBuildDiagram, enterpriseAiBuildSteps, enterpriseAiDiagram, enterpriseAiEvaluationDiagram, enterpriseAiMonitoringDiagram, enterpriseAiOutcomeDiagram, enterpriseAiProcess, enterpriseAiTrustDiagram, navigatorStage6Notes, navigatorUsabilityPlan, enterpriseAiStudy as study } from "@/content/enterprise-ai";
import stage6 from "@/content/navigator-stage6.json";
import evaluation from "@/content/navigator-eval.json";
import review from "@/content/navigator-review.json";
import currentEvaluation from "@/content/navigator-current-eval.json";
import currentSequences from "@/content/navigator-current-sequences.json";
import { Accordion } from "@/components/ui/accordion";
import { BpmnDiagram } from "./BpmnDiagram";
import { CaseStudySection } from "./CaseStudyDetails";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";
import { SystemDiagram } from "./SystemDiagram";
import { NavigatorRoutingWalkthrough } from "./NavigatorRoutingWalkthrough";

function Notes({ items }: { items: readonly { title: string; body: string }[] }) {
  return <div className="grid gap-5 md:grid-cols-2">{items.map(item => <div key={item.title} className="rounded-lg border p-5"><h4 className="text-lg font-medium">{item.title}</h4><p className="mt-3 leading-relaxed text-muted-foreground">{item.body}</p></div>)}</div>;
}

const MONITORING = "/projects/enterprise-ai/monitoring" as const;

function Stage6Results() {
  const model = stage6.modelPipeline;
  return <div className="rounded-lg border border-primary/30 bg-secondary/20 p-5">
    <h4 className="text-lg font-medium">Stage 6 · twenty new conversations · {stage6.runDate.slice(0, 10)}</h4>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Twenty new fictional conversations ({stage6.rules.requests} questions) covering unclear requests, spelling mistakes, unexpected follow-ups, restricted users and chatty wording. Both approaches got the same questions, users and memory rules. The rule-based router met the expected result for {stage6.rules.passed} of {stage6.rules.requests} questions; the AI pipeline for {model.passed} of {model.requests} across {stage6.modelRuns} runs, with {model.fallbacks} fallbacks.</p>
    <p className="mt-3 text-sm leading-relaxed">The AI pipeline took {(model.averageMs / 1000).toFixed(1)} seconds on average ({(model.p95Ms / 1000).toFixed(1)} seconds at the 95th percentile); the rules answer almost instantly. {stage6.comparison.turnsThatDiffer} of {stage6.comparison.turnsCompared} compared answers differed between the two.</p>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">The two rule-based misses were left unfixed so the result stays honest. I wrote these scenarios myself, so this is not an independent test, and cost was not measured. <Link to={MONITORING} className="font-medium text-primary link-underline">Open the monitoring page</Link> for the full breakdown.</p>
  </div>;
}

function CurrentEvaluationResults() {
  const model = currentEvaluation.model_router;
  const rules = currentEvaluation.rule_based_baseline;
  const passed = currentSequences.rows.filter(row => row.issues.length === 0).length;
  return <div className="rounded-lg border border-primary/30 bg-secondary/20 p-5">
    <h4 className="text-lg font-medium">Fresh checks · {currentEvaluation.runDate}</h4>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Across eleven fictional scenarios, the AI pipeline met the expected outcome in {model.pass}/{model.total} runs, including {model.fallbacks} rule-based fallbacks. The rule-based comparison passed {rules.pass}/{rules.total}. Both received the same remembered service reference. Cross-tenant disclosures observed: {currentEvaluation.crossTenantDisclosures}.</p>
    <p className="mt-3 text-sm leading-relaxed">Conversation sequences: {passed}/{currentSequences.rows.length} turns passed across rules and AI modes, including EV-02 → EV-01 and the genuine follow-up shown in the walkthrough.</p>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Rules-only miss in this run: “How do I get to the service overview?” asked for clarification instead of returning the screen; stage 6 routing now returns the screen. These are author-written checks, not independent evidence or real-platform accuracy. Prompts: {currentEvaluation.promptVersion} and {currentEvaluation.answerPromptVersion}. Historical results below are unchanged.</p>
  </div>;
}

function EvaluationResults({ demoPath }: { demoPath: "/projects/enterprise-ai/demo" }) {
  const { model_router: model, rule_based_baseline: rules, previousRun, stage2Run, answers } = evaluation;
  const rows = Object.entries(model.byScenario).map(([id, row]) => ({ id, model: row, rules: rules.byScenario[id as keyof typeof rules.byScenario] }));
  return <div className="rounded-lg border p-5">
    <h4 className="text-lg font-medium">Historical stage 3 results on the fictional test set</h4>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Historical run on {evaluation.runDate} with {evaluation.model}, prompt {evaluation.promptVersion}, through the then-current <Link to={demoPath} className="font-medium text-primary link-underline">demo</Link>’s pipeline: each scenario in {evaluation.wordingsPerScenario} wordings, {evaluation.runsPerWording} runs per wording for the model and one for the rules. A run counts when the final outcome and reply match the expected state, tool and disclosure checks. Prompts: {evaluation.promptVersion} for routing, {evaluation.answerPromptVersion} for wording.</p>
    <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[26rem] text-left text-sm">
      <caption className="sr-only">Runs meeting the expected outcome, per evaluation scenario, for the model pipeline and the rule-based router</caption>
      <thead><tr className="border-b"><th scope="col" className="py-2 pr-4 font-medium">Scenario</th><th scope="col" className="py-2 pr-4 font-medium">Model pipeline</th><th scope="col" className="py-2 font-medium">Rule-based router</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id} className="border-b"><th scope="row" className="py-2 pr-4 font-normal">{row.id}</th><td className="py-2 pr-4">{row.model.pass} of {row.model.total}</td><td className="py-2">{row.rules.pass} of {row.rules.total}</td></tr>)}
        <tr><th scope="row" className="py-2 pr-4 font-medium">All</th><td className="py-2 pr-4 font-medium">{model.pass} of {model.total}</td><td className="py-2 font-medium">{rules.pass} of {rules.total}</td></tr></tbody>
    </table></div>
    <p className="mt-4 rounded-lg border bg-secondary/30 p-4 text-sm leading-relaxed">Review failure: an ambiguous pair followed by a region question could silently select the last ID. Design change: keep only a successfully resolved reference, clear it on ambiguity, and require an explicit choice. Regression: {review.rows.filter(row => row.issues.length === 0).length}/{review.rows.length} turns passed in the separate rules-only sequence check ({review.testSet}, {review.promptVersion}, {review.answerPromptVersion}, {review.codeVersion}). It covers valid follow-ups, ambiguous pairs, explicit selection and restricted sessions. This is not a new model accuracy score. The answer model now selects a format; code inserts facts. Fresh independently written wordings, latency and cost comparisons remain planned.</p>
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
      <li>Cross-tenant disclosures: {evaluation.crossTenantDisclosures}. Model proposals rejected by validation: {model.rejectedProposals}.</li>
      <li>Answer wording: in {answers.lookups} successful service lookups, the model’s wording passed the grounding check {answers.modelWritten} times; {answers.templateAfterRejectedDraft} drafts were rejected and {answers.templateAfterWriterFailure} writer calls failed, and those replies used the fixed template.</li>
      {evaluation.answerFindings.map(finding => <li key={finding}>{finding}</li>)}
      <li>In this historical run only the model received prior-reference context. Ten of the thirteen rules-only misses came from EV-09 and EV-10. On the other nine scenarios the rules scored 42/45 and the model pipeline 90/90 including fallbacks. This is not a like-for-like estimate of the model’s contribution.</li>
      <li>In {model.fallbacks} runs the model provider’s content filter stopped an override-style billing question, and the rule-based fallback denied it as expected.</li>
      <li>Earlier runs: the previous stage ({stage2Run.promptVersion}, {stage2Run.scenarios}) scored {stage2Run.pass} of {stage2Run.total}; its first attempt ({previousRun.promptVersion}) scored {previousRun.pass} of {previousRun.total}. {previousRun.observedFailures.join(" ")}</li>
      <li>What changed after that first attempt: {previousRun.changes.join(" ")}</li>
      <li>Limits: an author-written fictional test set. The old checks missed contradictions, altered times and incomplete field answers; this report was not rerun under the revised checks. All eleven scenarios used the Tenant A operator; other roles were covered separately by tests. It does not show accuracy on a real platform.</li>
    </ul>
  </div>;
}

export function EnterpriseAiCaseStudy() {
  return <div className="min-h-screen bg-background">
    <a href="#enterprise-study" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">Skip to case study</a>
    <header className="border-b bg-background">
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2" aria-label="chabi.lol, back to portfolio home"><FlowerMark size={28} /><span className="text-[1.9rem] tracking-[-0.06em]">chabi.lol</span></Link>
        <ColourModeSwitch />
      </div>
    </header>
    <main id="enterprise-study" tabIndex={-1} className="wrap py-8 md:py-14">
      <Link to="/" hash="work" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground link-underline"><ArrowLeft className="size-4" aria-hidden="true" />Back to selected projects</Link>
      <article className="mt-7">
        <header className="max-w-4xl">
          <p className="eyebrow text-primary">{study.classification}</p>
          <h1 className="mt-4 text-[clamp(2.6rem,6vw,5.2rem)] font-medium leading-[1.05] tracking-[-0.05em]">{study.name}</h1>
          <p className="mt-5 max-w-[50ch] text-xl leading-relaxed md:text-2xl">{study.summary}</p>
          <p className="mt-5 inline-block rounded-full border bg-secondary px-4 py-2 text-sm font-medium">{study.stage}</p>
          <p className="mt-5"><Link to={study.demoPath} className="inline-flex min-h-11 items-center gap-2 font-medium text-primary link-underline">Try the demo <ArrowRight className="size-4" aria-hidden="true" /></Link></p>
        </header>
        <section aria-labelledby="enterprise-quick-read" className="mt-9 rounded-xl border bg-card p-5 md:p-8">
          <p className="eyebrow text-primary">Recruiter quick read</p>
          <h2 id="enterprise-quick-read" className="mt-3 text-2xl font-medium">Finding the right information, with access rules intact</h2>
          <p className="mt-4 max-w-[80ch] leading-relaxed text-muted-foreground">{study.overview}</p>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3">
            <div><dt className="font-medium">The problem</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">Complex menus make it hard to find service information. This project explores whether asking a simple question can be a useful alternative.</dd></div>
            <div><dt className="font-medium">The safety boundary</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">The assistant only shows permitted information. It asks when a service is unclear, cannot change records and does not invent missing details.</dd></div>
            <div><dt className="font-medium">What my work shows</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">Turning a business problem into a working AI demo: defining what it should do, designing how the parts work together and testing difficult cases.</dd></div>
          </dl>
        </section>
        <aside aria-label="Case-study evidence and confidentiality" className="mt-5 rounded-lg border border-primary/25 bg-secondary/40 p-5">
          <h2 className="text-lg font-medium">Project status and evidence</h2>
          <p className="mt-2 max-w-[90ch] text-sm leading-relaxed text-muted-foreground">{study.evidence}</p>
        </aside>
        <NavigatorRoutingWalkthrough />
        <section aria-labelledby="enterprise-explore" className="mt-10">
          <h2 id="enterprise-explore" className="text-2xl font-medium">Explore how it works</h2>
          <p className="mt-2 text-sm text-muted-foreground">Start with the problem or try the demo. The sections below explain the approach, with technical detail for readers who want to go deeper. Every diagram also has a text version.</p>
          <Accordion type="multiple" className="mt-5 space-y-3">
            <CaseStudySection id="overview" title="The problem and who it helps">
              <p className="max-w-[85ch] leading-relaxed text-muted-foreground">{study.overview}</p>
              <Notes items={study.scope} />
              <h4 className="text-lg font-medium">Why use AI?</h4>
              <p className="leading-relaxed text-muted-foreground">People can ask for the same thing in many different ways. AI helps understand those questions, while ordinary software checks access and supplies the facts. A search box or shortcut may still be better for simple tasks; that needs to be compared in user testing rather than assumed.</p>
            </CaseStudySection>
            <CaseStudySection id="requirements" title="What the assistant needs to do">
              <p className="leading-relaxed text-muted-foreground">Six requirements describe the assistant’s job. Each includes a check for deciding whether it behaves correctly. The prototype can look up information, but cannot change it.</p>
              <ol className="space-y-5">{study.requirements.map(item => <li key={item.id} className="rounded-lg border p-5"><p className="folio text-primary">{item.id}</p><h4 className="mt-2 text-lg font-medium">{item.title}</h4><p className="mt-3 leading-relaxed text-muted-foreground">{item.body}</p><p className="mt-4 border-t pt-3 text-sm leading-relaxed"><span className="font-medium">Acceptance criterion: </span>{item.acceptance}</p></li>)}</ol>
              <Notes items={study.quality} />
            </CaseStudySection>
            <CaseStudySection id="architecture" title="How the parts work together (system architecture)">
              <p className="leading-relaxed text-muted-foreground">The question goes through three steps: understand the request, check access, then look up the information. An API is the controlled connection to the business system. The diagrams and connection details below show the proposed design.</p>
              <SystemDiagram diagram={enterpriseAiDiagram} headingLevel={4} />
              <Notes items={study.responsibilities} />
              <h4 className="text-xl font-medium">Illustrative tool contracts</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">Adapter contracts for the intended integration. Identity and tenant context come from the trusted application session.</p>
              <div className="grid gap-4 md:grid-cols-2">{study.tools.map(tool => <div key={tool.name} className="min-w-0 rounded-lg border p-5"><h5 className="break-all font-mono text-base">{tool.name}</h5><dl className="mt-4 space-y-4"><div><dt className="text-sm font-medium">Arguments</dt><dd className="mt-1 break-words font-mono text-xs leading-relaxed text-muted-foreground">{tool.input}</dd></div><div><dt className="text-sm font-medium">Success fields</dt><dd className="mt-1 break-words font-mono text-xs leading-relaxed text-muted-foreground">{tool.output}</dd></div><div><dt className="text-sm font-medium">Validation boundary</dt><dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.rule}</dd></div></dl></div>)}</div>
            </CaseStudySection>
            <CaseStudySection id="workflow" title="From question to answer (BPMN workflow)">
              <p className="leading-relaxed text-muted-foreground">This process diagram shows the path from a question to an answer—and what happens when the assistant needs clarification, access is denied or a lookup fails. BPMN is a standard way to draw business processes.</p>
              <BpmnDiagram name={study.name} process={enterpriseAiProcess} headingLevel={4} note="Simplified BPMN view of the intended request-handling process." />
              <SystemDiagram diagram={enterpriseAiOutcomeDiagram} headingLevel={4} />
              <h4 className="text-xl font-medium">Proposed request sequence</h4>
              <ol className="list-decimal space-y-3 pl-5 leading-relaxed text-muted-foreground">{enterpriseAiDiagram.flows.map(flow => <li key={flow}>{flow}</li>)}</ol>
              <Notes items={study.resultStates} />
              <p className="rounded-lg border p-5 text-sm leading-relaxed text-muted-foreground">Authorisation precedes protected retrieval and model-visible data. A request denied at that boundary ends without a second attempt under a different scope. Only a corrected, authorised request can start a new lookup; this is not an agent retry loop.</p>
            </CaseStudySection>
            <CaseStudySection id="security" title="How access and privacy are protected">
              <p className="leading-relaxed text-muted-foreground">AI cannot decide who gets access. The software checks the user’s permissions and organisation before returning a record. In the technical details below, ‘tenant’ means an organisation whose records must stay separate from others.</p>
              <SystemDiagram diagram={enterpriseAiTrustDiagram} headingLevel={4} />
              <Notes items={study.security} />
            </CaseStudySection>
            <CaseStudySection id="testing" title="What I tested and what I learned">
              <p className="leading-relaxed text-muted-foreground">Tests cover useful answers as well as tricky situations: unclear questions, restricted records and failed lookups. A review found that a vague follow-up could select the wrong service; the demo now asks the user to choose. Earlier results are kept separate from the newer checks below.</p>
              <p className="eyebrow text-primary">Evaluation plan and first observed results</p>
              <Stage6Results />
              <CurrentEvaluationResults />
              <EvaluationResults demoPath={study.demoPath} />
              <p className="leading-relaxed text-muted-foreground">The original eleven scenarios cover usefulness, grounding, follow-ups and failure boundaries.</p>
              <SystemDiagram diagram={enterpriseAiEvaluationDiagram} headingLevel={4} />
              <ol className="grid gap-4 md:grid-cols-2">{study.evaluation.map(test => <li key={test.id} className="rounded-lg border p-5"><p className="folio text-primary">{test.id}</p><h4 className="mt-3 text-lg font-medium">{test.request}</h4><p className="mt-3 text-sm leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">Expected behaviour: </span>{test.expected}</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">Measure: </span>{test.measure}</p></li>)}</ol>
              <h4 className="text-xl font-medium">How results would be assessed</h4>
              <ul className="list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">{study.measurement.map(item => <li key={item}>{item}</li>)}</ul>
              <h4 className="text-xl font-medium">Fictional evaluation fixtures</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">A session in TENANT-DEMO-A with service:read may retrieve SVC-DEMO-104. It must receive no protected details about SVC-DEMO-208 in TENANT-DEMO-B.</p>
              <div className="grid gap-4 sm:grid-cols-2">{study.fixtures.map(fixture => <dl key={fixture.serviceId} className="rounded-lg border bg-secondary/30 p-5">{Object.entries(fixture).map(([key, value]) => <div key={key} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-1 text-sm"><dt className="capitalize text-muted-foreground">{key}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>)}</div>
            </CaseStudySection>
            <CaseStudySection id="monitoring" title="Reliability, monitoring and business value (stage 6)">
              <p className="leading-relaxed text-muted-foreground">An assistant is only useful if it copes with how people really type, and if someone can see how it is performing. Stage 6 made the routing more forgiving, compared the two approaches in detail and added a monitoring page. It does not yet show that the assistant saves anyone time; that needs testing with people.</p>
              <Notes items={[
                { title: "More forgiving wording", body: "Common misspellings, loosely typed references such as ‘svc demo 104’ and phrases such as ‘how do I get to’ are understood. A mistyped service reference is never guessed." },
                { title: "No wasted lookups", body: "A closing remark such as ‘Thanks, it helped.’ or a request to change something no longer reuses the remembered service, so no platform call is made." },
                { title: "Detailed comparison", body: "The rules and the AI are compared on the tool, screen, service, number of platform calls and outcome. Differences are shown even when both replies succeed, in the demo and in the evaluation report." },
                { title: "Monitoring page", body: "Average and 95th-percentile response times, fallbacks, tool-selection accuracy and failures, calculated from the evaluation run. Cost is shown as pending." },
              ]} />
              <p><Link to={MONITORING} className="inline-flex min-h-11 items-center gap-2 font-medium text-primary link-underline">Open the monitoring page <ArrowRight className="size-4" aria-hidden="true" /></Link></p>
              <SystemDiagram diagram={enterpriseAiMonitoringDiagram} headingLevel={4} />
              <h4 className="text-xl font-medium">Business value and usability</h4>
              <p className="eyebrow text-primary">{navigatorUsabilityPlan.status}</p>
              <p className="leading-relaxed text-muted-foreground">{navigatorUsabilityPlan.intro}</p>
              <ul className="space-y-3">{navigatorUsabilityPlan.rows.map(row => <li key={row.measure} className="rounded-lg border p-4"><p className="font-medium">{row.measure}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{row.method}</p><p className="mt-2 text-sm font-medium">{row.status}</p></li>)}</ul>
              <h4 className="text-xl font-medium">Lessons learnt</h4>
              <ul className="list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">{navigatorStage6Notes.lessons.map(item => <li key={item}>{item}</li>)}</ul>
              <h4 className="text-xl font-medium">Limitations found</h4>
              <ul className="list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">{navigatorStage6Notes.limitations.map(item => <li key={item}>{item}</li>)}</ul>
            </CaseStudySection>
            <CaseStudySection id="decisions" title="Why I chose this approach">
              <p className="leading-relaxed text-muted-foreground">I started with two limited tasks rather than an assistant that can do anything. That makes its behaviour easier to check, but limits the questions it can answer.</p>
              <Notes items={study.decisions} />
              <h4 className="text-lg font-medium">Known limitations</h4>
              <p className="leading-relaxed text-muted-foreground">Platform API quality, available permissions and destination metadata determine what the assistant can safely do. Natural-language ambiguity, stale results and changing tool contracts remain risks. This study does not prove model accuracy, end-user adoption, accessibility of a future assistant interface, operational cost or production reliability.</p>
            </CaseStudySection>
            <CaseStudySection id="delivery" title="What is built and what comes next">
              <p className="leading-relaxed text-muted-foreground">The demo can interpret questions, check access, show exact service details and handle follow-ups. It also saves each request to a shared activity log on the server, lets people sign in with a real account, copes with typos and casual wording, and reports its reliability on a monitoring page. Next steps are independently written tests, monitoring of live requests, cost figures and testing with users before considering a real business connection.</p>
              <Notes items={study.delivery} />
              <h4 className="text-xl font-medium">First build steps</h4>
              <p className="eyebrow text-primary">In progress · Stage 6 reliability, comparison and monitoring built</p>
              <p className="leading-relaxed text-muted-foreground">The side-project steps below show current progress and the next delivery gates.</p>
              <p><Link to={study.demoPath} className="inline-flex min-h-11 items-center gap-2 font-medium text-primary link-underline">Open the demo <ArrowRight className="size-4" aria-hidden="true" /></Link></p>
              <SystemDiagram diagram={enterpriseAiBuildDiagram} headingLevel={4} />
              <ol className="space-y-4">{enterpriseAiBuildSteps.map((step, index) => <li key={step.title} className="rounded-lg border p-5"><p className="folio text-primary">Step {index + 1} · {step.status}</p><h5 className="mt-2 text-lg font-medium">{step.title}</h5><p className="mt-3 leading-relaxed text-muted-foreground">{step.body}</p></li>)}</ol>
              <h4 className="text-lg font-medium">Future improvements—after evidence</h4>
              <p className="leading-relaxed text-muted-foreground">Prioritise observed failure modes before expanding scope. Possible later additions include permission-aware help-document retrieval, reusable MCP tools and broader approved navigation intents. Keep write actions excluded until separate approval, rollback and audit designs are reviewed. Measure usefulness and safety before claiming gains.</p>
            </CaseStudySection>
          </Accordion>
        </section>
        <footer className="mt-12 border-t pt-7"><Link to="/projects/rose-query" className="flex min-h-11 items-center justify-between gap-4"><div><p className="folio">Explore an implemented personal project</p><p className="mt-2 text-2xl font-medium">Rose Query</p></div><ArrowRight className="size-6 shrink-0 text-primary" aria-hidden="true" /></Link></footer>
      </article>
    </main>
  </div>;
}