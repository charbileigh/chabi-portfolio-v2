import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlowerMark } from "@/components/portfolio/FlowerMark";
import { credentials, currentRole, featuredProjects, indexProjects, previousRoles, profile } from "@/content/portfolio";
import { enterpriseAiStudy } from "@/content/enterprise-ai";
import { cvExperience, cvTechnicalSkills, education, publications } from "@/content/recruiter";

export const Route = createFileRoute("/cv")({
  head: () => ({
    meta: [
      { title: "CV · Mmasechaba Justicia Francesca Seopa (Chabi)" },
      {
        name: "description",
        content: "One-page CV for Chabi Seopa, Technical Systems Analyst in Johannesburg: experience, education, skills and projects.",
      },
      { property: "og:title", content: "CV · Mmasechaba Justicia Francesca Seopa (Chabi)" },
      { property: "og:description", content: "Experience, education, skills and projects of Technical Systems Analyst Chabi Seopa." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CvPage,
});

const selectedOther = ["Petal Cases", "Bunny Burrow"];

function CvPage() {
  const others = indexProjects.filter((p) => selectedOther.includes(p.name));
  return (
    <div className="min-h-screen bg-secondary py-8 print:bg-background print:py-0">
      <div className="no-print mx-auto mb-6 flex max-w-[860px] items-center justify-between px-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to portfolio
        </Link>
        <Button variant="hero" onClick={() => window.print()}>
          <Download /> Download PDF
        </Button>
      </div>

      <article className="cv-sheet mx-auto max-w-[860px] bg-card px-10 py-10 text-[0.82rem] leading-relaxed shadow-lift print:max-w-none print:px-0 print:py-0 print:shadow-none sm:px-14">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b pb-6">
          <div>
            <h1 className="display text-5xl">
              {profile.firstName} <em className="text-primary">{profile.rest}</em>
            </h1>
            <p className="mt-2 text-base font-medium">
              {profile.role} · {profile.location}
            </p>
          </div>
          <div className="ml-auto flex items-start gap-3 text-right text-xs text-muted-foreground">
            <div className="space-y-0.5">
              <p>
                <a href={`mailto:${profile.email}`} className="text-primary">{profile.email}</a>
              </p>
              <p><a href={profile.linkedin} className="text-primary link-underline">linkedin.com/in/chabi-seopa</a></p>
              <p><a href={profile.github} className="text-primary link-underline">github.com/charbileigh</a></p>
            </div>
            <FlowerMark size={34} />
          </div>
        </header>

        <section className="mt-5">
          <p className="text-[0.9rem] text-foreground/85">
            {profile.summary}
          </p>
        </section>

        <div className="mt-6 grid gap-8 md:grid-cols-[1.7fr_1fr] print:grid-cols-[1.7fr_1fr]">
          <div>
            <h2 className="eyebrow border-b pb-1.5">Professional experience</h2>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{cvExperience.professional.join(" · ")}</p>
            <div className="mt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-lg">{currentRole.title}</h3>
                <span className="font-mono text-[0.7rem] text-muted-foreground">{currentRole.period}</span>
              </div>
              <p className="text-xs font-semibold text-primary">{currentRole.company}</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-foreground/80">
                {currentRole.scope.map((s) => (
                  <li key={s.title}>
                    <span className="font-semibold text-foreground">{s.title}.</span> {s.body.split(". ")[0]?.replace(/\.$/, "")}.
                  </li>
                ))}
              </ul>
            </div>
            {previousRoles.map((r) => (
              <div key={r.title} className="mt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-base">{r.title}</h3>
                  <span className="shrink-0 font-mono text-[0.7rem] text-muted-foreground">{r.period}</span>
                </div>
                <p className="text-xs font-semibold text-primary">{r.company}</p>
                {r.body && <p className="mt-1 text-foreground/80">{r.body}</p>}
                {r.highlights && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-foreground/80">
                    {[...r.highlights.slice(0, 2), ...r.highlights.slice(3, 4)].map((h) => <li key={h}>{h}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <aside className="space-y-6">
            <section>
              <h2 className="eyebrow border-b pb-1.5">Education</h2>
              {education.map((e) => (
                <div key={e.title} className="mt-3">
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.place} · {e.status}
                  </p>
                </div>
              ))}
            </section>
            <section>
              <h2 className="eyebrow border-b pb-1.5">Certifications</h2>
              <ul className="mt-3 space-y-1.5">
                {credentials.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="eyebrow border-b pb-1.5">Publications</h2>
              {publications.map((p) => (
                <div key={p.title} className="mt-3">
                  <p className="font-semibold leading-snug">{p.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {p.venue} · {p.date}
                  </p>
                  <p className="text-xs text-muted-foreground">{p.authors}</p>
                </div>
              ))}
            </section>
            <section>
              <h2 className="eyebrow border-b pb-1.5">Technical skills</h2>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{cvTechnicalSkills.join(" · ")}</p>
            </section>
            <section>
              <h2 className="eyebrow border-b pb-1.5">Project experience</h2>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{cvExperience.projects.join(" · ")}</p>
              <p className="mt-2 text-xs text-muted-foreground">Applied through independent portfolio projects, not employer deployments.</p>
              <ul className="mt-3 space-y-2">
                <li><Link to="/projects/enterprise-ai" className="font-semibold text-primary link-underline">{enterpriseAiStudy.name}</Link><span className="text-xs text-muted-foreground"> — {enterpriseAiStudy.cvSummary}</span></li>
                {featuredProjects.map((p) => (
                  <li key={p.name}>
                    <Link to={p.caseStudyPath} className="font-semibold text-primary link-underline">{p.name}</Link>
                    <span className="text-xs text-muted-foreground"> — {p.cvSummary}</span>
                  </li>
                ))}
                {others.map((p) => (
                  <li key={p.name}>
                    {p.caseStudyPath ? (
                      <Link to={p.caseStudyPath} className="font-semibold text-primary link-underline">{p.name}</Link>
                    ) : (
                      <a href={p.links.find((link) => link.label === "Code")?.href} className="font-semibold text-primary link-underline">{p.name}</a>
                    )}
                    <span className="text-xs text-muted-foreground"> — {p.cvSummary}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                More at <a href="https://chabi.lol" className="text-primary link-underline">chabi.lol</a>
                {" · "}<a href={profile.github} className="text-primary link-underline">github.com/charbileigh</a>
              </p>
            </section>
          </aside>
        </div>
      </article>
    </div>
  );
}
