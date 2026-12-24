import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { enterpriseAiDiagram, enterpriseAiStudy as study } from "@/content/enterprise-ai";
import { Accordion } from "@/components/ui/accordion";
import { CaseStudySection } from "./CaseStudyDetails";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";
import { SystemDiagram } from "./SystemDiagram";

function Notes({ items }: { items: readonly { title: string; body: string }[] }) {
  return <div className="grid gap-5 md:grid-cols-2">{items.map(item => <div key={item.title} className="rounded-lg border p-5"><h4 className="text-lg font-medium">{item.title}</h4><p className="mt-3 leading-relaxed text-muted-foreground">{item.body}</p></div>)}</div>;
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
        </header>
        <section aria-labelledby="enterprise-quick-read" className="mt-9 rounded-xl border bg-card p-5 md:p-8">
          <p className="eyebrow text-primary">Recruiter quick read</p>
          <h2 id="enterprise-quick-read" className="mt-3 text-2xl font-medium">AI integration without giving the model platform authority</h2>
          <p className="mt-4 max-w-[80ch] leading-relaxed text-muted-foreground">{study.overview}</p>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3">
            <div><dt className="font-medium">What this demonstrates</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">Requirements analysis, API integration design, bounded agent behaviour, permission boundaries and evaluation planning.</dd></div>
            <div><dt className="font-medium">Design contribution</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">An independently authored technical scenario: use cases, component responsibilities, illustrative contracts, security controls and prototype gates.</dd></div>
            <div><dt className="font-medium">Evidence boundary</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">Design artifacts only. No employer connection, implemented AI service, executed evaluation or measured outcome.</dd></div>
          </dl>
        </section>
        <aside aria-label="Case-study evidence and confidentiality" className="mt-5 rounded-lg border border-primary/25 bg-secondary/40 p-5">
          <h2 className="text-lg font-medium">Realistic scenario, clearly labelled evidence</h2>
          <p className="mt-2 max-w-[90ch] text-sm leading-relaxed text-muted-foreground">{study.evidence} All service records below are fictional demonstration data; there are no client names, proprietary diagrams, credentials or real platform endpoints.</p>
        </aside>
        <section aria-labelledby="enterprise-explore" className="mt-10">
          <h2 id="enterprise-explore" className="text-2xl font-medium">Explore the technical design</h2>
          <p className="mt-2 text-sm text-muted-foreground">Open any section for detail. Several sections can stay open; diagrams also have a text version.</p>
          <Accordion type="multiple" className="mt-5 space-y-3">
            <CaseStudySection id="overview" title="Project overview and business problem">
              <p className="max-w-[85ch] leading-relaxed text-muted-foreground">{study.overview}</p>
              <Notes items={study.scope} />
              <h4 className="text-lg font-medium">Why AI is useful here—and where it is not</h4>
              <p className="leading-relaxed text-muted-foreground">The useful AI task is interpreting varied user phrasing and explaining authorised results. Finding record ownership, enforcing permissions and establishing service state remain deterministic platform responsibilities. A conventional search or shortcut may be enough for simple navigation; the evaluation must compare that baseline rather than assume chat is better.</p>
            </CaseStudySection>
            <CaseStudySection id="requirements" title="Requirements and acceptance criteria">
              <p className="leading-relaxed text-muted-foreground">Proposed requirements for a limited read-only prototype. Acceptance criteria describe what must be tested; they are not completed test results.</p>
              <ol className="space-y-5">{study.requirements.map(item => <li key={item.id} className="rounded-lg border p-5"><p className="folio text-primary">{item.id}</p><h4 className="mt-2 text-lg font-medium">{item.title}</h4><p className="mt-3 leading-relaxed text-muted-foreground">{item.body}</p><p className="mt-4 border-t pt-3 text-sm leading-relaxed"><span className="font-medium">Acceptance criterion: </span>{item.acceptance}</p></li>)}</ol>
              <Notes items={study.quality} />
            </CaseStudySection>
            <CaseStudySection id="architecture" title="System architecture and API integration">
              <SystemDiagram diagram={enterpriseAiDiagram} headingLevel={4} />
              <Notes items={study.responsibilities} />
              <h4 className="text-xl font-medium">Illustrative tool contracts</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">These describe a proposed adapter, not real endpoint names or an existing MCP server. Identity and tenant context are supplied by the trusted application session.</p>
              <div className="grid gap-4 md:grid-cols-2">{study.tools.map(tool => <div key={tool.name} className="min-w-0 rounded-lg border p-5"><h5 className="break-all font-mono text-base">{tool.name}</h5><dl className="mt-4 space-y-4"><div><dt className="text-sm font-medium">Arguments</dt><dd className="mt-1 break-words font-mono text-xs leading-relaxed text-muted-foreground">{tool.input}</dd></div><div><dt className="text-sm font-medium">Success fields</dt><dd className="mt-1 break-words font-mono text-xs leading-relaxed text-muted-foreground">{tool.output}</dd></div><div><dt className="text-sm font-medium">Validation boundary</dt><dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.rule}</dd></div></dl></div>)}</div>
            </CaseStudySection>
            <CaseStudySection id="workflow" title="Request workflow and failure handling">
              <h4 className="text-xl font-medium">Proposed request sequence</h4>
              <ol className="list-decimal space-y-3 pl-5 leading-relaxed text-muted-foreground">{enterpriseAiDiagram.flows.map(flow => <li key={flow}>{flow}</li>)}</ol>
              <Notes items={study.resultStates} />
              <p className="rounded-lg border p-5 text-sm leading-relaxed text-muted-foreground">Authorisation precedes protected retrieval and model-visible data. A request denied at that boundary ends without a second attempt under a different scope. Only a corrected, authorised request can start a new lookup; this is not an agent retry loop.</p>
            </CaseStudySection>
            <CaseStudySection id="security" title="Security, tenant isolation and guardrails">
              <p className="leading-relaxed text-muted-foreground">Proposed controls, not a security certification or an audited implementation. The central principle is that model output cannot grant permission or expand tenant scope.</p>
              <Notes items={study.security} />
            </CaseStudySection>
            <CaseStudySection id="testing" title="Testing and evaluation">
              <p className="eyebrow text-primary">Evaluation plan · Not executed</p>
              <p className="leading-relaxed text-muted-foreground">Eight designed scenarios cover usefulness, grounding and failure boundaries. A checked requirement or a plausible example is not evidence that the system passes it.</p>
              <ol className="grid gap-4 md:grid-cols-2">{study.evaluation.map(test => <li key={test.id} className="rounded-lg border p-5"><p className="folio text-primary">{test.id} · Designed, not run</p><h4 className="mt-3 text-lg font-medium">{test.request}</h4><p className="mt-3 text-sm leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">Expected behaviour: </span>{test.expected}</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">Measure: </span>{test.measure}</p></li>)}</ol>
              <h4 className="text-xl font-medium">How results would be assessed</h4>
              <ul className="list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">{study.measurement.map(item => <li key={item}>{item}</li>)}</ul>
              <h4 className="text-xl font-medium">Fictional evaluation fixtures</h4>
              <p className="text-sm leading-relaxed text-muted-foreground">Illustrative records only. A session in TENANT-DEMO-A with service:read may retrieve SVC-DEMO-104. It must receive no protected details about SVC-DEMO-208 in TENANT-DEMO-B. These are expected results, not executed checks.</p>
              <div className="grid gap-4 sm:grid-cols-2">{study.fixtures.map(fixture => <dl key={fixture.serviceId} className="rounded-lg border bg-secondary/30 p-5">{Object.entries(fixture).map(([key, value]) => <div key={key} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-3 py-1 text-sm"><dt className="capitalize text-muted-foreground">{key}</dt><dd className="break-words font-medium">{value}</dd></div>)}</dl>)}</div>
            </CaseStudySection>
            <CaseStudySection id="decisions" title="Design decisions and trade-offs">
              <Notes items={study.decisions} />
              <h4 className="text-lg font-medium">Known limitations</h4>
              <p className="leading-relaxed text-muted-foreground">Platform API quality, available permissions and destination metadata determine what the assistant can safely do. Natural-language ambiguity, stale results and changing tool contracts remain risks. This study does not prove model accuracy, end-user adoption, accessibility of a future assistant interface, operational cost or production reliability.</p>
            </CaseStudySection>
            <CaseStudySection id="delivery" title="Prototype roadmap and future improvements">
              <p className="leading-relaxed text-muted-foreground">The current outcome is a reviewable design package. Progression from proof of concept to prototype is a proposed delivery plan, not an accomplished professional milestone.</p>
              <Notes items={study.delivery} />
              <h4 className="text-lg font-medium">Future improvements—after evidence</h4>
              <p className="leading-relaxed text-muted-foreground">Prioritise observed failure modes before expanding scope. Possible later additions include permission-aware help-document retrieval, reusable MCP tools and broader approved navigation intents. Keep write actions excluded until separate approval, rollback and audit designs are reviewed. No improvement percentages or business savings are assumed.</p>
            </CaseStudySection>
          </Accordion>
        </section>
        <footer className="mt-12 border-t pt-7"><Link to="/projects/rose-query" className="flex min-h-11 items-center justify-between gap-4"><div><p className="folio">Explore an implemented personal project</p><p className="mt-2 text-2xl font-medium">Rose Query</p></div><ArrowRight className="size-6 shrink-0 text-primary" aria-hidden="true" /></Link></footer>
      </article>
    </main>
  </div>;
}