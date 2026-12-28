import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  featuredProjects,
  indexProjects,
  portfolioNarrative,
  projectCompetencies,
  type ProjectCategory,
} from "@/content/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { projectImages } from "./project-images";
import { enterpriseAiStudy, enterpriseAiEvidence, enterpriseAiEvaluationNote } from "@/content/enterprise-ai";

const categoryNote: Record<ProjectCategory, string> = {
  Testing: "Testing & quality",
  Tools: "Everyday tools",
};

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="wrap py-20 md:py-28">
      <SectionHeading number="01" label="Work" id="work-title" title="Selected projects" />

      <Reveal className="mb-12 overflow-hidden rounded-xl border bg-card">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">What each project mainly demonstrates</caption>
          <thead className="bg-secondary/50">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium md:px-6">Project</th>
              <th scope="col" className="px-4 py-3 font-medium md:px-6">Primary competency</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {projectCompetencies.map((item) => (
              <tr key={item.name}>
                <th scope="row" className="px-4 py-3 align-top font-medium md:px-6">
                  {item.path ? (
                    <Link to={item.path} className="text-primary link-underline">{item.name}</Link>
                  ) : (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-primary link-underline">{item.name}<span className="sr-only"> (new tab)</span></a>
                  )}
                </th>
                <td className="px-4 py-3 align-top leading-relaxed text-muted-foreground md:px-6">{item.competency}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>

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
            <Reveal as="article" key={p.name} delay={i * 100} className="portfolio-project group">
              <a
                href={p.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open the ${p.name} demo in a new tab`}
                className="portfolio-project-preview block overflow-hidden rounded-lg border bg-parchment shadow-card"
              >
                {cover && <img src={cover.src} alt={cover.alt} width={1200} height={800} loading="lazy" className="block aspect-[3/2] w-full object-contain" />}
              </a>
              <div className="portfolio-project-copy pt-6">
                <p className="eyebrow">{p.category}</p>
                <h3 className="mt-2 text-[clamp(2rem,3vw,2.7rem)] leading-tight tracking-[-0.045em]">{p.name}</h3>
                <p className="mt-2 max-w-[52ch] leading-relaxed text-muted-foreground">{p.blurb}</p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Topics">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full bg-secondary px-3 py-1 font-sans text-[0.7rem] text-muted-foreground">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium">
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
    </section>
  );
}
