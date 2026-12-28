import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CaseStudyProject, ProjectCaseStudy as ProjectCaseStudyContent } from "@/content/portfolio";
import { ColourModeSwitch } from "./ColourMode";
import { FlowerMark } from "./FlowerMark";
import { Reveal, useRevealSetup } from "./Reveal";
import { projectImages } from "./project-images";
import { CaseStudyDetails } from "./CaseStudyDetails";

type ProjectCaseStudyProps = {
  project: CaseStudyProject;
  study: ProjectCaseStudyContent;
  nextProject?: CaseStudyProject;
};

export function ProjectCaseStudy({ project, study, nextProject }: ProjectCaseStudyProps) {
  useRevealSetup();
  const cover = projectImages[project.name];

  return (
    <div id="top" className="portfolio-case-study min-h-screen bg-background">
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
            <Reveal className="mt-10 max-w-lg overflow-hidden rounded-lg border bg-parchment shadow-card md:mt-14">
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

          <CaseStudyDetails project={project} study={study} />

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
                  <p className="mt-2 text-2xl font-medium tracking-[-0.03em] group-hover:text-primary">Back to all projects</p>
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
