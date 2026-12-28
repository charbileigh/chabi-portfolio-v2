import { currentRole, professionalAiCaseStudy, previousRoles } from "@/content/portfolio";
import { Reveal } from "./Reveal";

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

          <Reveal as="article" className="professional-case-study mt-12 overflow-hidden rounded-2xl border bg-card" >
            <header className="border-b bg-secondary/30 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="eyebrow text-primary">Professional case study</p>
                <span className="rounded-full border border-primary/20 bg-card px-3 py-1 text-xs text-muted-foreground">Anonymised · Proof of concept</span>
              </div>
              <h3 className="mt-4 max-w-[26ch] text-[clamp(1.65rem,2.8vw,2.15rem)] font-medium leading-tight tracking-[-0.035em]">{professionalAiCaseStudy.title}</h3>
            </header>
            <div className="p-6 md:p-8">
              <section aria-label="The professional problem">
                <h4 className="flex items-center gap-3 text-sm font-semibold"><span className="professional-step" aria-hidden="true">01</span>The problem</h4>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{professionalAiCaseStudy.problem}</p>
              </section>
              <section aria-label="Professional contributions" className="mt-7 border-t pt-6">
                <h4 className="flex items-center gap-3 text-sm font-semibold"><span className="professional-step" aria-hidden="true">02</span>My contribution</h4>
                <ol className="mt-4 grid gap-3 sm:grid-cols-2">
                  {professionalAiCaseStudy.contributions.map((contribution, i) => <li key={contribution} className="portfolio-motion-card rounded-xl border bg-background/60 p-4">
                    <span className="folio text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{contribution}</p>
                  </li>)}
                </ol>
              </section>
              <section aria-label="Professional outcome" className="mt-6 rounded-xl border border-primary/20 bg-secondary/40 p-5">
                <h4 className="flex items-center gap-3 text-sm font-semibold"><span className="professional-step" aria-hidden="true">03</span>Outcome</h4>
                <p className="mt-3 text-sm leading-relaxed">{professionalAiCaseStudy.outcome}</p>
              </section>
            </div>
            <p className="border-t px-6 py-4 text-xs leading-relaxed text-muted-foreground md:px-8">{professionalAiCaseStudy.boundary}</p>
          </Reveal>

        </div>
      </div>
    </section>
  );
}
