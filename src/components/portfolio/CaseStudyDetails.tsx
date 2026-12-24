import type { ReactNode } from "react";
import type { CaseStudyProject, ProjectCaseStudy } from "@/content/portfolio";
import { featuredProjects, indexProjects } from "@/content/portfolio";
import { projectImplementationDetails, projectReviewDetails, projectSystems } from "@/content/project-systems";
import { projectProcesses } from "@/content/project-processes";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SystemDiagram } from "./SystemDiagram";
import { BpmnDiagram } from "./BpmnDiagram";
import { RoseQueryEvaluation, RoseQueryLld } from "./RoseQueryLld";

export function CaseStudySection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <AccordionItem value={id} className="rounded-lg border bg-card px-5 md:px-7">
    <AccordionTrigger className="gap-4 py-5 text-lg tracking-[-0.02em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:text-xl">{title}</AccordionTrigger>
    <AccordionContent className="space-y-6 pb-7">{children}</AccordionContent>
  </AccordionItem>;
}

const Detail = CaseStudySection;

function Text({ title, body }: { title: string; body: string }) {
  return <div><h3 className="text-lg font-medium">{title}</h3><p className="mt-3 max-w-[80ch] leading-relaxed text-muted-foreground">{body}</p></div>;
}

function List({ items }: { items: string[] }) {
  return <ul className="mt-4 list-disc space-y-3 pl-5 leading-relaxed text-muted-foreground">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

export function CaseStudyDetails({ project, study }: { project: CaseStudyProject; study: ProjectCaseStudy }) {
  const system = projectSystems[project.name];
  const process = projectProcesses[project.name];
  if (!system || !process) return null;
  const introduction = [...featuredProjects, ...indexProjects].find(item => item.name === project.name)?.blurb ?? study.headline;
  const implementation = projectImplementationDetails[project.name];
  const review = projectReviewDetails[project.name];

  return <section className="mt-10" aria-labelledby="explore-study-title">
    <p className="eyebrow text-primary">At a glance</p>
    <p className="mt-3 max-w-[70ch] text-lg leading-relaxed">{introduction}</p>
    {review && <div className="mt-5 rounded-xl border bg-card p-5 md:p-7">
      <p className="eyebrow text-primary">Recruiter quick read</p>
      <dl className="mt-4 grid gap-6 md:grid-cols-3">
        <div><dt className="font-medium">What it demonstrates</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.capability}</dd></div>
        <div><dt className="font-medium">My contribution</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{study.contribution}</dd></div>
        <div><dt className="font-medium">Implementation & evidence boundary</dt><dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.boundary}</dd></div>
      </dl>
    </div>}
    <h2 id="explore-study-title" className="mt-8 text-2xl font-medium tracking-[-0.03em]">Explore the case study</h2>
    <p className="mt-2 text-sm text-muted-foreground">Start with the overview, or open a technical section to explore the detail. You can keep several sections open.</p>
    <Accordion type="multiple" className="mt-5 space-y-3">
      <Detail id="overview" title="Project overview">
        <Text title="The problem" body={study.problem} />
        <Text title="My contribution" body={study.contribution} />
        <Text title="The outcome" body={study.outcome} />
        <div><h3 className="text-lg font-medium">Tools & implementation</h3><ul className="mt-4 flex flex-wrap gap-2" aria-label={`${project.name} tools`}>{study.tools.map(tool => <li key={tool} className="rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">{tool}</li>)}</ul></div>
      </Detail>
      <Detail id="architecture" title="System architecture">
        <p className="max-w-[70ch] leading-relaxed text-muted-foreground">These diagrams describe the implementation in the source repository, not a hypothetical enterprise system. Proposed improvements are listed separately.</p>
        {system.diagrams.map(diagram => <SystemDiagram key={diagram.id} diagram={diagram} />)}
        <div><h3 className="text-xl font-medium">Design decisions & trade-offs</h3><div className="mt-4 grid gap-4 md:grid-cols-3">{system.decisions.map(decision => <div key={decision.title} className="rounded-lg border p-5"><Text title={decision.title} body={decision.body} /></div>)}</div></div>
      </Detail>
      <Detail id="process" title="Business process modelling">
        <div><h3 className="text-xl font-medium">The user journey</h3><ol className="mt-4 grid gap-4 sm:grid-cols-2">{system.journey.map((step, index) => <li key={step} className="flex gap-3 leading-relaxed"><span className="font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span><span className="text-muted-foreground">{step}</span></li>)}</ol></div>
        <Text title="BPMN workflow" body="The architecture diagram shows the system’s parts. This BPMN view shows responsibilities, the decision point and the alternative path." />
        <BpmnDiagram name={project.name} process={process} />
      </Detail>
      <Detail id="design" title="Low-level design">
        {project.name === "Rose Query" ? <RoseQueryLld /> : <>
          <p className="leading-relaxed text-muted-foreground">Implementation-level responsibilities and rules, summarised from the source evidence in this study—not a new implementation or hypothetical redesign.</p>
          {implementation?.map(item => <Text key={item.title} title={item.title} body={item.body} />)}
        </>}
      </Detail>
      <Detail id="testing" title="Testing and evaluation">
        {review && <div><h3 className="text-xl font-medium">Requirements → implementation → evidence</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">A technical review guide grounded in the documented implementation. Review steps below are not a claim that a fresh live run has passed.</p><ol className="mt-5 space-y-4">{review.validation.map(item => <li key={item.requirement} className="rounded-lg border p-5"><h4 className="text-lg font-medium">{item.requirement}</h4><dl className="mt-4 space-y-3 text-sm leading-relaxed"><div><dt className="font-medium">Implementation mechanism</dt><dd className="mt-1 text-muted-foreground">{item.mechanism}</dd></div><div><dt className="font-medium">What to inspect or exercise</dt><dd className="mt-1 text-muted-foreground">{item.review}</dd></div><div><dt className="font-medium">What the evidence does not prove</dt><dd className="mt-1 text-muted-foreground">{item.limit}</dd></div></dl></li>)}</ol></div>}
        <div><h3 className="text-xl font-medium">Evidence in the project</h3><List items={study.evidence} /></div>
        {project.name === "Rose Query" && <RoseQueryEvaluation />}
        <div><h3 className="text-xl font-medium">Constraints & failure handling</h3><List items={system.limitations} /></div>
        <div><h3 className="text-lg font-medium">Inspect the implementation</h3><p className="mt-2 text-muted-foreground">Source files behind this study. Repository evidence is not a claim of a current live test run.</p><ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">{system.sourceFiles.map(file => <li key={file} className="min-w-0"><a className="break-all text-primary link-underline" href={`${project.code}/blob/main/${file}`} target="_blank" rel="noopener noreferrer">{file}<span className="sr-only"> (new tab)</span></a></li>)}</ul></div>
      </Detail>
      <Detail id="ai" title="AI integration and future improvements">
        {process.ai.current && <div className="rounded-lg border p-5"><p className="eyebrow text-primary">Current implementation · Optional local service</p><div className="mt-3"><Text title="The existing Rose Tutor" body={process.ai.current} /></div></div>}
        <div className="rounded-lg border border-primary/25 bg-secondary/40 p-5 md:p-7">
          <p className="eyebrow text-primary">Proposed only · Not implemented</p>
          <h3 className="mt-3 text-2xl font-medium">How this could evolve into an AI project</h3>
          <p className="mt-4 max-w-[75ch] leading-relaxed text-muted-foreground">{process.ai.current ? "These proposals improve the existing optional tutor; they are not implemented improvements or measured results. The current prototype is described separately above." : "These are future design proposals, not existing AI features or measured results. Each starts with a specific user problem, keeps human oversight and defines how to check whether AI adds value."}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">{([
            ["The AI opportunity", process.ai.opportunity],
            ["Implementation approach", process.ai.delivery],
            ["Safety & human oversight", process.ai.safeguards],
            ["Evaluation before rollout", process.ai.evaluation],
          ] as const).map(([title, body]) => <Text key={title} title={title} body={body} />)}</div>
        </div>
        <div><p className="eyebrow text-primary">Not implemented</p><h3 className="mt-2 text-xl font-medium">What I would improve next</h3><List items={system.nextSteps} /></div>
      </Detail>
    </Accordion>
  </section>;
}