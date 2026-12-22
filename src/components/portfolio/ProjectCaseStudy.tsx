import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CaseStudyProject, ProjectCaseStudy as ProjectCaseStudyContent } from "@/content/portfolio";
import { projectSystems } from "@/content/project-systems";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";
import { Reveal, useRevealSetup } from "./Reveal";
import { projectImages } from "./project-images";
import { SystemDiagram } from "./SystemDiagram";
import { BpmnDiagram } from "./BpmnDiagram";
import { projectProcesses } from "@/content/project-processes";

type ProjectCaseStudyProps = {
  project: CaseStudyProject;
  study: ProjectCaseStudyContent;
  nextProject?: CaseStudyProject;
};

export function ProjectCaseStudy({ project, study, nextProject }: ProjectCaseStudyProps) {
  useRevealSetup();
  const cover = projectImages[project.name];
  const system = projectSystems[project.name];
  const process = projectProcesses[project.name];

  return (
    <div id="top" className="min-h-screen bg-background">
      <a href="#case-study" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">
        Skip to case study
      </a>
      <header className="border-b bg-background/85 backdrop-blur-md">
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <Link to="/" className="group inline-flex items-center gap-2" aria-label="chabi.lol, back to portfolio home">
            <FlowerMark size={28} className="mark-spin" />
            <span className="font-serif text-[1.9rem] leading-none tracking-[-0.06em]">chabi.lol</span>
          </Link>
          <ColourModeSwitch />
        </div>
      </header>

      <main id="case-study" tabIndex={-1} className="wrap py-8 md:py-14">
        <Link to="/" hash="work" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground link-underline hover:text-primary">
          <ArrowLeft className="size-4" /> Back to selected projects
        </Link>

        <article className="mt-8">
          <Reveal as="header" className="max-w-4xl">
            <p className="eyebrow">Project case study · {project.category}</p>
            <h1 className="display mt-4 text-[clamp(3.2rem,7vw,6.5rem)]">{project.name}</h1>
            <p className="mt-5 max-w-[32ch] text-[clamp(1.35rem,2.4vw,2rem)] leading-snug text-foreground/85">
              {study.headline}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {project.demo && <Button asChild variant="hero">
                <a href={project.demo} target="_blank" rel="noopener noreferrer">
                  Open live demo <ArrowUpRight />
                  <span className="sr-only">for {project.name} (new tab)</span>
                </a>
              </Button>}
              <Button asChild variant="outline">
                <a href={project.code} target="_blank" rel="noopener noreferrer">
                  <Github /> Source code
                  <span className="sr-only">for {project.name} (new tab)</span>
                </a>
              </Button>
            </div>
          </Reveal>

          {cover && (
            <Reveal className="mt-10 overflow-hidden rounded-lg border bg-parchment shadow-card md:mt-14">
              <img
                src={cover.src}
                alt={cover.alt}
                width={1200}
                height={800}
                fetchPriority="high"
                className="block aspect-[3/2] w-full object-contain"
              />
            </Reveal>
          )}

          <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.8fr)] md:gap-14">
            <div>
              <CaseStudySection number="01" title="The problem" body={study.problem} />
              <CaseStudySection number="02" title="My contribution" body={study.contribution} />
              <CaseStudySection number="03" title="The outcome" body={study.outcome} />
            </div>

            <div className="space-y-6">
              <Reveal as="aside" className="rounded-lg border bg-card p-6 shadow-card">
                <p className="folio">Tools & implementation</p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${project.name} tools`}>
                  {study.tools.map((tool) => (
                    <li key={tool} className="rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground">{tool}</li>
                  ))}
                </ul>
              </Reveal>
              <Reveal as="aside" className="rounded-lg border bg-card p-6 shadow-card" delay={80}>
                <p className="folio">Evidence in the project</p>
                <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {study.evidence.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </Reveal>
            </div>
          </div>

          <Reveal className="mt-4 rounded-lg border border-primary/25 bg-secondary/60 p-6 md:p-8">
            <p className="eyebrow text-primary">Toward AI forward deployed engineering</p>
            <p className="mt-3 max-w-[70ch] text-lg leading-relaxed text-foreground/85">{study.aiConnection}</p>
          </Reveal>

          {system && (
            <div className="mt-14 space-y-10">
              <section aria-labelledby="system-design-title">
                <p className="folio"><span className="text-primary">04</span> / Inside the system</p>
                <h2 id="system-design-title" className="mt-3 text-3xl font-medium tracking-[-0.04em]">System design</h2>
                <p className="mt-4 max-w-[70ch] leading-relaxed text-muted-foreground">These diagrams describe the implementation in the source repository, not a hypothetical enterprise system. Proposed improvements are listed separately.</p>
                <div className="mt-6 space-y-6">{system.diagrams.map((diagram) => <SystemDiagram key={diagram.id} diagram={diagram} />)}</div>
              </section>
              <section className="rounded-lg border bg-card p-6 md:p-8">
                <h2 className="text-2xl font-medium">The user journey</h2>
                <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                  {system.journey.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-relaxed"><span className="font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span><span className="text-muted-foreground">{step}</span></li>)}
                </ol>
              </section>
              {process && <section aria-labelledby="bpmn-title">
                <p className="folio"><span className="text-primary">05</span> / Process design</p>
                <h2 id="bpmn-title" className="mt-3 text-3xl font-medium tracking-[-0.04em]">BPMN workflow</h2>
                <p className="mt-4 max-w-[70ch] leading-relaxed text-muted-foreground">The architecture diagram shows the system’s parts. This BPMN view shows responsibilities, the decision point and the alternative path.</p>
                <div className="mt-6"><BpmnDiagram name={project.name} process={process} /></div>
              </section>}
              <section>
                <h2 className="text-3xl font-medium tracking-[-0.04em]">Design decisions & trade-offs</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {system.decisions.map((decision) => <div key={decision.title} className="rounded-lg border bg-card p-6"><h3 className="text-lg font-medium">{decision.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{decision.body}</p></div>)}
                </div>
              </section>
              <div className="grid gap-6 md:grid-cols-2">
                <section className="rounded-lg border p-6"><h2 className="text-2xl font-medium">Constraints & failure handling</h2><ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">{system.limitations.map((item) => <li key={item}>{item}</li>)}</ul></section>
                <section className="rounded-lg border bg-secondary/40 p-6"><p className="eyebrow text-primary">Not implemented</p><h2 className="mt-2 text-2xl font-medium">What I would improve next</h2><ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">{system.nextSteps.map((item) => <li key={item}>{item}</li>)}</ul></section>
              </div>
              {process && <section aria-labelledby="ai-extension-title" className="rounded-xl border border-primary/25 bg-secondary/40 p-6 md:p-8">
                <p className="eyebrow text-primary">06 / Proposed only · Not implemented</p>
                <h2 id="ai-extension-title" className="mt-3 text-3xl font-medium tracking-[-0.04em]">How this could evolve into an AI project</h2>
                <p className="mt-4 max-w-[75ch] leading-relaxed text-muted-foreground">These are future design proposals, not existing AI features or measured results. Each starts with a specific user problem, keeps human oversight and defines how to check whether AI adds value.</p>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {([
                    ["The AI opportunity", process.ai.opportunity],
                    ["Implementation approach", process.ai.delivery],
                    ["Safety & human oversight", process.ai.safeguards],
                    ["Evaluation before rollout", process.ai.evaluation],
                  ] as const).map(([title, body]) => <div key={title}><h3 className="text-lg font-medium">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p></div>)}
                </div>
              </section>}
              <section className="border-t pt-6"><h2 className="text-lg font-medium">Inspect the implementation</h2><p className="mt-2 text-sm text-muted-foreground">Source files behind this study. Repository evidence is not a claim of a current live test run.</p><ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">{system.sourceFiles.map((file) => <li key={file}><a className="text-sm text-primary link-underline" href={`${project.code}/blob/main/${file}`} target="_blank" rel="noopener noreferrer">{file}<span className="sr-only"> (new tab)</span></a></li>)}</ul></section>
            </div>
          )}

          <Reveal as="footer" className="mt-12 border-t pt-7">
            {nextProject ? (
              <Link to={nextProject.caseStudyPath} resetScroll={true} className="group flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="folio">Next case study</p>
                  <p className="mt-2 text-2xl font-medium tracking-[-0.03em] group-hover:text-primary">{nextProject.name}</p>
                </div>
                <ArrowRight className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <Link to="/" hash="work" className="group flex items-center justify-between gap-4">
                <div>
                  <p className="folio">Keep exploring</p>
                  <p className="mt-2 text-2xl font-medium tracking-[-0.03em] group-hover:text-primary">Back to all five projects</p>
                </div>
                <ArrowRight className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </Reveal>
        </article>
      </main>
    </div>
  );
}

function CaseStudySection({ number, title, body }: { number: string; title: string; body: string }) {
  return (
    <Reveal as="section" className="border-t py-7 first:border-t-0 first:pt-0 md:py-9">
      <p className="folio"><span className="text-primary">{number}</span> / Case study</p>
      <h2 className="mt-3 text-3xl font-medium tracking-[-0.04em]">{title}</h2>
      <p className="mt-4 max-w-[65ch] text-[1.05rem] leading-relaxed text-muted-foreground">{body}</p>
    </Reveal>
  );
}
