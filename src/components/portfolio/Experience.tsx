import { currentRole, professionalAiCaseStudy, previousRoles } from "@/content/portfolio";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Reveal } from "./Reveal";

function ProfessionalDetail({ title, number, children }: { title: string; number?: string; children: ReactNode }) {
  return (
    <Collapsible className="professional-case-disclosure">
      <h4>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="group h-auto min-h-12 w-full justify-between gap-3 whitespace-normal px-0 py-4 text-left text-sm font-medium hover:bg-transparent hover:text-primary">
            <span className="flex min-w-0 items-center gap-3">
              {number && <span className="professional-step" aria-hidden="true">{number}</span>}
              <span>{title}</span>
            </span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
          </Button>
        </CollapsibleTrigger>
      </h4>
      <CollapsibleContent>
        <div className="pb-5 text-sm leading-relaxed text-muted-foreground">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="border-t">
      <div className="wrap grid gap-12 py-20 md:grid-cols-[1fr_1.8fr] md:gap-20 md:py-28">
        <Reveal className="md:sticky md:top-28 md:self-start">
          <p className="folio">
            <span className="text-primary">02</span> / Career
          </p>
          <h2 id="experience-title" className="display mt-3 text-[clamp(2.7rem,4.6vw,4rem)]">
            Experience
          </h2>
          <p className="mt-5 max-w-[32ch] text-sm leading-relaxed text-muted-foreground">
            I’ve worked on the same kinds of systems from different sides, first as a developer, then in configuration and
            L2 support, and now as an analyst.
          </p>
        </Reveal>

        <div>
          <ol className="relative border-l border-border pl-8">
            <Reveal as="li" className="relative pb-12">
              <span className="absolute -left-[38.5px] top-1.5 grid size-[13px] place-items-center rounded-full bg-primary ring-4 ring-blush" />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-primary">{currentRole.company}</p>
                <p className="font-mono text-xs text-muted-foreground">{currentRole.period}</p>
              </div>
              <h3 className="mt-2 text-[clamp(1.8rem,2.6vw,2.3rem)] leading-tight tracking-[-0.03em]">{currentRole.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{currentRole.summary}</p>
              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                {currentRole.scope.map((s, i) => (
                  <div
                    key={s.title}
                    className={`portfolio-motion-card rounded-lg border bg-card p-5 ${i === currentRole.scope.length - 1 && currentRole.scope.length % 2 === 1 ? "sm:col-span-2" : ""}`}
                  >
                    <dt className="font-semibold">{s.title}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</dd>
                  </div>
                ))}
              </dl>
              <article className="professional-case-study mt-8 overflow-hidden border bg-card">
                <header className="professional-case-header border-b">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="eyebrow text-primary">Professional case study</p>
                    <span className="text-xs text-muted-foreground">Anonymised · Proof of concept</span>
                  </div>
                  <h3 className="mt-4 text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.035em]">{professionalAiCaseStudy.title}</h3>
                </header>
                <div className="professional-case-body">
                  <ProfessionalDetail title="The problem" number="01">
                    <p>{professionalAiCaseStudy.problem}</p>
                  </ProfessionalDetail>
                  <ProfessionalDetail title="What I configured and tested" number="02">
                    <ol className="space-y-4">
                      {professionalAiCaseStudy.contributions.map((contribution, i) => (
                        <li key={contribution} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-3">
                          <span className="professional-step" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                          <div>
                            <h5 className="font-medium text-foreground">{["Use case and requirements", "Agent configuration, skills and guardrails", "Response and permission checks", "Prototype collaboration and demonstration"][i] ?? "Contribution"}</h5>
                            <p className="mt-1">{contribution}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </ProfessionalDetail>
                  <ProfessionalDetail title="What the prototype showed" number="03">
                    <p>{professionalAiCaseStudy.outcome}</p>
                  </ProfessionalDetail>
                  <ProfessionalDetail title="How I would check a response" number="04">
                    <div className="space-y-4">
                      <p className="text-xs">{professionalAiCaseStudy.example.label}</p>
                      <blockquote className="border-l-2 border-primary/30 pl-4 text-foreground">“{professionalAiCaseStudy.example.request}”</blockquote>
                      <dl className="space-y-3">
                        {professionalAiCaseStudy.example.responses.map(response => <div key={response.title}>
                          <dt className="font-medium text-foreground">{response.title}</dt>
                          <dd className="mt-1">{response.body}</dd>
                        </div>)}
                      </dl>
                      <div className="border-t pt-4">
                        <h4 className="font-medium text-foreground">How I would measure the benefit</h4>
                        <p className="mt-2">{professionalAiCaseStudy.evaluation}</p>
                      </div>
                    </div>
                  </ProfessionalDetail>
                  <ProfessionalDetail title="Potential Applications and Future Development" number="05">
                    <p className="mb-4 text-xs leading-relaxed">{professionalAiCaseStudy.extensionsIntro}</p>
                    <div className="professional-case-nested">
                      {[...professionalAiCaseStudy.extensions, ...professionalAiCaseStudy.otherExtensions].map(extension => (
                        <ProfessionalDetail key={extension.title} title={extension.title}>
                          <p>{extension.body}</p>
                        </ProfessionalDetail>
                      ))}
                    </div>
                  </ProfessionalDetail>
                </div>
                <p className="professional-case-footer border-t text-xs leading-relaxed text-muted-foreground"><Link to="/projects/enterprise-ai" className="text-primary link-underline">Enterprise AI Navigator</Link>{professionalAiCaseStudy.boundary.slice("Enterprise AI Navigator".length)}</p>
              </article>
            </Reveal>

            {previousRoles.map((role, roleIndex) => {
              const tasks = role.highlights ?? (role.body ? [role.body] : []);
              return (
              <Reveal as="li" key={`${role.company}-${role.title}`} className={`relative ${roleIndex < previousRoles.length - 1 ? "pb-12" : ""}`}>
                <span className="absolute -left-[38.5px] top-1.5 size-[13px] rounded-full border-2 border-primary bg-background" />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-primary">{role.company}</p>
                  <p className="font-mono text-xs text-muted-foreground">{role.period}</p>
                </div>
                <h3 className="mt-2 text-[clamp(1.8rem,2.6vw,2.3rem)] leading-tight tracking-[-0.03em]">{role.title}</h3>
                {role.highlights && role.body && <p className="mt-3 leading-relaxed text-muted-foreground">{role.body}</p>}
                {tasks.length > 0 && (
                  <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                    {tasks.map((body, i) => (
                      <div key={body} className={`portfolio-motion-card rounded-lg border bg-card p-5 ${i === tasks.length - 1 && tasks.length % 2 === 1 ? "sm:col-span-2" : ""}`}>
                        <dt className="font-semibold">{role.taskTitles?.[i] ?? "Responsibilities"}</dt>
                        <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
