import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Github, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  featuredProjects,
  findProjects,
  indexProjects,
  portfolioNarrative,
  projectCategories,
  type ProjectCategory,
} from "@/content/portfolio";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { projectImages } from "./project-images";
import { enterpriseAiStudy } from "@/content/enterprise-ai";

const categoryNote: Record<ProjectCategory, string> = {
  Testing: "Testing & quality",
  Tools: "Everyday tools",
};

export function Work() {
  const [filter, setFilter] = useState<(typeof projectCategories)[number]>("All");
  const [query, setQuery] = useState("");
  const visible = useMemo(
    () => findProjects(query, filter),
    [query, filter],
  );

  return (
    <section id="work" aria-labelledby="work-title" className="wrap py-20 md:py-28">
      <SectionHeading number="01" label="Work" id="work-title" title="Selected projects" />

      <Reveal as="article" className="mb-12 rounded-xl border border-primary/25 bg-card p-6 md:p-9">
        <div className="grid gap-7 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow text-primary">{enterpriseAiStudy.classification} · AI integration</p>
            <h3 className="mt-3 text-3xl font-medium tracking-[-0.04em] md:text-4xl">{enterpriseAiStudy.name}</h3>
            <p className="mt-3 max-w-[65ch] leading-relaxed text-muted-foreground">{enterpriseAiStudy.summary}</p>
            <p className="mt-4 text-sm font-medium">{enterpriseAiStudy.stage}</p>
            <Link to={enterpriseAiStudy.path} aria-label="Read the Enterprise AI Navigator case study" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary link-underline">Explore the design case study <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
          </div>
          <div className="rounded-lg border bg-secondary/40 p-5">
            <p className="folio">Illustrative design flow</p>
            <ol className="mt-4 space-y-3 text-sm">{["User question", "Permission-aware tool selection", "Approved platform API", "Sourced answer or safe refusal"].map((step, index) => <li key={step} className="flex gap-3"><span className="text-primary">{String(index + 1).padStart(2, "0")}</span><span>{step}</span></li>)}</ol>
            <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">An independent scenario—not an employer project. Fictional data, proposed architecture and an evaluation plan; no deployed AI or measured results.</p>
          </div>
        </div>
      </Reveal>

      <div className="grid gap-10 md:grid-cols-2">
        {featuredProjects.map((p, i) => {
          const cover = projectImages[p.name];
          return (
            <Reveal as="article" key={p.name} delay={i * 120} className="group">
              <a
                href={p.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open the ${p.name} demo in a new tab`}
                className="block overflow-hidden rounded-lg border bg-parchment shadow-card transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-lift"
              >
                {cover && <img src={cover.src} alt={cover.alt} width={1200} height={800} loading="lazy" className="block aspect-[3/2] w-full object-contain transition-transform duration-700 group-hover:scale-[1.03]" />}
              </a>
              <div className="pt-6">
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
          <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
            {projectCategories.map((c) => (
              <Button
                key={c}
                variant="chip"
                size="pill"
                data-active={filter === c}
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c}
                <span className="font-sans text-[0.65rem] opacity-70">
                  {c === "All" ? indexProjects.length : indexProjects.filter((p) => p.category === c).length}
                </span>
              </Button>
            ))}
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
            <Input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} aria-label="Search projects" placeholder="Search projects…" className="h-10 bg-card pl-10 pr-10" />
            {query && <Button variant="ghost" size="icon-sm" aria-label="Clear project search" title="Clear search" onClick={() => setQuery("")} className="absolute right-1 top-1"><X /></Button>}
          </div>
          <p role="status" className="text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? "project" : "projects"}</p>
        </div>

        {visible.length === 0 && (
          <div className="py-12 text-center">
            <Search aria-hidden="true" className="mx-auto size-6 text-primary" />
            <h4 className="mt-4 font-serif text-2xl">No matching projects</h4>
            <Button variant="link" onClick={() => { setQuery(""); setFilter("All"); }}>Reset filters</Button>
          </div>
        )}
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => {
            const image = projectImages[p.name];
            const destination = p.links[0];
            return (
            <li
              key={p.name}
              className="group flex flex-col overflow-hidden rounded-lg border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card"
            >
              {image && destination && <a href={destination.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} (new tab)`} className="block overflow-hidden border-b bg-parchment"><img src={image.src} alt={image.alt} width={1200} height={800} loading="lazy" className="block aspect-[3/2] w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" /></a>}
              <div className="flex flex-1 flex-col p-5">
              <p className="folio">{categoryNote[p.category]}</p>
              <h4 className="mt-3 font-sans text-2xl font-medium leading-tight tracking-normal">{p.name}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.blurb}</p>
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
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
