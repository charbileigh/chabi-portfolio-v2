import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  featuredProjects,
  indexProjects,
  portfolioNarrative,
  projectCompetencies,
  type ProjectCategory,
} from "@/content/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { Spaceship } from "./Spaceship";
import { projectImages } from "./project-images";
import { enterpriseAiStudy, enterpriseAiEvidence, enterpriseAiEvaluationNote } from "@/content/enterprise-ai";

const categoryNote: Record<ProjectCategory, string> = {
  Testing: "Testing & quality",
  Tools: "Everyday tools",
};

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="border-t">
      <div className="wrap">
      <SectionHeading number="01" label="Work" id="work-title" title="Selected projects" aside={portfolioNarrative.projectInvitation} />

      <Reveal className="mb-12 overflow-hidden rounded-xl border bg-card">
        <table className="w-full table-fixed text-left text-sm">
          <caption className="border-b bg-secondary/30 px-4 py-4 text-left md:px-6">
            <span className="block font-medium">Skills at a glance</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">Scan the main strengths, expand supporting skills, or select a project to explore the evidence.</span>
          </caption>
          <thead className="hidden bg-secondary/50 sm:table-header-group">
            <tr>
              <th scope="col" className="w-[24%] px-4 py-3 font-medium md:px-6">Project</th>
              <th scope="col" className="w-[32%] px-4 py-3 font-medium md:px-6">Primary competency</th>
              <th scope="col" className="px-4 py-3 font-medium md:px-6">Supporting skills</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {projectCompetencies.map((item) => (
              <tr key={item.name} className="block py-2 sm:table-row sm:py-0">
                <th scope="row" className="block px-4 py-3 text-left align-top font-medium sm:table-cell md:px-6">
                  {item.path ? (
                    <Link to={item.path} className="text-primary link-underline">{item.name}</Link>
                  ) : (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-primary link-underline">{item.name}<span className="sr-only"> (new tab)</span></a>
                  )}
                </th>
                <td className="block px-4 pb-3 align-top leading-relaxed sm:table-cell sm:py-4 md:px-6">
                  <span className="mb-1 block text-xs font-medium text-muted-foreground sm:hidden">Primary competency</span>
                  {item.competency}
                </td>
                <td className="block px-4 pb-3 align-top sm:table-cell sm:py-4 md:px-6">
                  <span className="mb-2 block text-xs font-medium text-muted-foreground sm:hidden">Supporting skills</span>
                  <Collapsible>
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" className="group h-auto min-h-11 w-full justify-between gap-2 whitespace-normal px-3 text-left text-primary" aria-label={`Supporting skills for ${item.name}`}>
                        <span>4 supporting skills</span><ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform motion-reduce:transition-none group-data-[state=open]:rotate-180" />
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <ul aria-label={`Secondary competencies for ${item.name}`} className="mt-2 grid gap-1.5 px-3 pb-1 text-muted-foreground">
                        {item.secondary.map((skill) => <li key={skill} className="flex items-start gap-2 leading-relaxed"><span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-primary/60" /><span>{skill}</span></li>)}
                      </ul>
                    </CollapsibleContent>
                  </Collapsible>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

      <Reveal className="journey-spaceship"><Spaceship /><p className="spaceship-note">{portfolioNarrative.spaceshipNote}</p></Reveal>

      <Reveal as="article" className="portfolio-project navigator-feature mb-12 rounded-xl border border-primary/25 bg-card p-6 md:p-9">
        <div className="grid gap-7 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow text-primary">{enterpriseAiStudy.classification} · AI integration</p>
            <h3 className="mt-3 text-3xl font-medium tracking-[-0.04em] md:text-4xl">{enterpriseAiStudy.name}</h3>
            <p className="mt-3 max-w-[65ch] leading-relaxed text-muted-foreground">{enterpriseAiStudy.summary}</p>
            <p className="mt-4 text-sm font-medium">{enterpriseAiStudy.stage}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Button asChild variant="hero"><Link to={enterpriseAiStudy.demoPath} aria-label="Try the Enterprise AI Navigator demo">Try the demo <ArrowUpRight className="size-4" aria-hidden="true" /></Link></Button>
              <Link to={enterpriseAiStudy.path} aria-label="Read the Enterprise AI Navigator case study" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary link-underline">Read the case study <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <p className="mt-5 max-w-[65ch] text-xs leading-relaxed text-muted-foreground">Independent side project, not employer work. Fictional records and a simulated API; not connected to a real enterprise platform.</p>
          </div>
          <div className="navigator-feature-evidence rounded-lg border bg-secondary/40 p-5">
            <p className="folio">Current implementation</p>
            <dl className="mt-4 divide-y divide-border text-sm">{enterpriseAiEvidence.map(item => <div key={item.label} className="grid gap-1 py-3 first:pt-0"><dt className="font-medium text-primary">{item.label}</dt><dd className="leading-relaxed">{item.value}</dd></div>)}</dl>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{enterpriseAiEvaluationNote}</p>
          </div>
        </div>
      </Reveal>

      <div className="grid gap-10 md:grid-cols-2">
        {featuredProjects.map((p, i) => {
          const cover = projectImages[p.name];
          return (
            <Reveal as="article" key={p.name} delay={i * 100} className="portfolio-project group flex flex-col">
              <a
                href={p.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open the ${p.name} demo in a new tab`}
                className="portfolio-project-preview block overflow-hidden rounded-lg border bg-parchment shadow-card"
              >
                <span className="project-window-bar" aria-hidden="true"><span className="project-window-dots"><i /><i /><i /></span><span>{p.name} / live preview</span><ArrowUpRight className="size-3.5" /></span>
                {cover && <img src={cover.src} alt={cover.alt} width={1200} height={800} loading="lazy" className="block aspect-[3/2] w-full object-contain" />}
              </a>
              <div className="portfolio-project-copy flex flex-1 flex-col pt-6">
                <p className="eyebrow">{p.category}</p>
                <h3 className="mt-2 text-[clamp(2rem,3vw,2.7rem)] leading-tight tracking-[-0.045em]">{p.name}</h3>
                <p className="mt-2 max-w-[52ch] leading-relaxed text-muted-foreground">{p.blurb}</p>
                {p.demoEvidence && <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">{p.demoEvidence}</p>}
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Topics">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full bg-secondary px-3 py-1 font-sans text-[0.7rem] text-muted-foreground">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-5 text-sm font-medium">
                  <Link to={p.caseStudyPath} aria-label={`Read the ${p.name} case study`} className="inline-flex items-center gap-1 text-primary link-underline">
                    Read case study <ArrowUpRight className="size-3.5" />
                  </Link>
                  <a href={p.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary link-underline">
                    Live demo <ArrowUpRight className="size-3.5" />
                    <span className="sr-only">for {p.name} (new tab)</span>
                  </a>
                  <a href={p.code} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted-foreground link-underline">
                    <Github className="size-3.5" /> Source code
                    <span className="sr-only">for {p.name} (new tab)</span>
                  </a>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 border-t pt-8">
          <div>
            <h3 className="text-3xl tracking-[-0.04em]">Supporting projects</h3>
            <p className="mt-1 max-w-[60ch] text-sm text-muted-foreground">{portfolioNarrative.supporting}</p>
          </div>
        </Reveal>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {indexProjects.map((p, projectIndex) => {
            const image = projectImages[p.name];
            const destination = p.links[0];
            return (
            <Reveal as="li"
              key={p.name}
              delay={projectIndex * 80}
              className="portfolio-supporting-project group flex flex-col overflow-hidden rounded-lg border bg-card"
            >
              {image && destination && <a href={destination.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} (new tab)`} className="block overflow-hidden border-b bg-parchment"><img src={image.src} alt={image.alt} width={1200} height={800} loading="lazy" className="block aspect-[3/2] w-full object-contain" /></a>}
              <div className="flex flex-1 flex-col p-5">
              <p className="folio">{categoryNote[p.category]}</p>
              <h4 className="mt-3 font-sans text-2xl font-medium leading-tight tracking-normal">{p.name}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.blurb}</p>
              <p className="mt-3 text-xs font-medium text-primary">{projectCompetencies.find((item) => item.name === p.name)?.competency}</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Languages used in ${p.name}`}>
                {p.languages.map((language) => (
                  <li key={language} className="rounded-full bg-secondary px-3 py-1 font-sans text-[0.7rem] text-muted-foreground">{language}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-4 border-t border-rule-soft pt-3 text-sm font-medium">
                {p.caseStudyPath && <Link to={p.caseStudyPath} aria-label={`Read the ${p.name} case study`} className="inline-flex items-center gap-1 text-primary link-underline">Case study <ArrowUpRight className="size-3.5" /></Link>}
                {p.links.map((l, i) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${l.label} for ${p.name} (new tab)`}
                    className={`inline-flex items-center gap-1 link-underline ${i === 0 ? "text-primary" : "text-muted-foreground"}`}
                  >
                    {l.label} <ArrowUpRight className="size-3.5" />
                  </a>
                ))}
              </div>
              </div>
            </Reveal>
            );
          })}
        </ul>
      </div>
      </div>
    </section>
  );
}
