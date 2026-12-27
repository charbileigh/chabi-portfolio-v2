import { Award, BookOpen, GraduationCap, MapPin } from "lucide-react";
import { credentials, currentLearning, expertiseAndTools, portfolioNarrative, profile } from "@/content/portfolio";
import { education, publications } from "@/content/recruiter";
import { Reveal } from "./Reveal";
import { DancingFlower } from "./DancingFlower";
import { AtAGlance } from "./Contact";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t bg-parchment/60">
      <div className="wrap grid gap-12 py-20 md:grid-cols-[1fr_1.8fr] md:gap-20 md:py-28">
        <Reveal className="md:sticky md:top-28 md:self-start">
          <p className="folio">
            <span className="text-primary">03</span> / Background & research
          </p>
          <h2 id="about-title" className="display mt-3 text-[clamp(2.7rem,4.6vw,4rem)]">
            A bit about me
          </h2>
          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 text-primary" /> {profile.location}
          </p>
          <ul className="mt-8 space-y-4">
            {education.map((e) => (
              <li key={e.title} className="flex gap-3">
                <GraduationCap className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">{e.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.place} · {e.status}
                  </p>
                </div>
              </li>
            ))}
            {credentials.map((c) => (
              <li key={c} className="flex gap-3">
                <Award className="mt-0.5 size-4 shrink-0 text-primary" />
                <p className="text-sm font-semibold">{c}</p>
              </li>
            ))}
          </ul>
          <DancingFlower />
        </Reveal>

        <div>
          <Reveal>
            <p className="font-serif text-[clamp(1.55rem,2.4vw,2.05rem)] leading-[1.25] tracking-[-0.022em]">
              I came to software through mechanical and mechatronic engineering. I still like taking something apart to
              understand how it works. These days, it’s more likely to be a <em className="text-primary">workflow</em>.
            </p>
          </Reveal>
          <Reveal className="mt-7 space-y-4 leading-[1.75] text-muted-foreground" delay={80}>
            <p>
              I studied at the University of Cape Town, where I earned my BSc in Mechanical and Mechatronic Engineering
              and later completed a Postgraduate Diploma in Disability Studies. Working across development, QA and support
              gave me different ways to look at the same problem. A change can
              make sense on a diagram and still do something unexpected when real data moves through it.
            </p>
            <p>
              I’m back at UCT for an MCom in Information Systems. I’m researching how testing contributes to project success
              in Scrum. I’m interested in what people learn from a test and how that shapes their decision to release a
              change.
            </p>
            <p>
              {portfolioNarrative.background}
            </p>
          </Reveal>

          <Reveal className="mt-12" delay={120}>
            <h3 className="text-2xl tracking-[-0.03em]">Expertise & tools</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">The problems I work on, and the tools I use to investigate, design and validate solutions.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {expertiseAndTools.map((t) => (
                <div key={t.area} className="rounded-lg border bg-card p-5">
                  <p className="eyebrow text-primary">{t.area}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.items.join(" · ")}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {t.tools.map((i) => (
                      <li key={i} className="rounded-full border border-rule-soft bg-background px-2.5 py-1 text-xs text-foreground/80">
                        {i}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12" delay={120}>
            <h3 className="text-2xl tracking-[-0.03em]">Currently learning</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">My current professional development, separate from completed certifications.</p>
            <ul className="mt-5 space-y-3 rounded-lg border bg-card p-5">
              {currentLearning.map(item => <li key={item} className="flex gap-3 text-sm leading-relaxed"><BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /><span>{item}</span></li>)}
            </ul>
          </Reveal>

          <Reveal className="mt-12" delay={120}>
            <h3 className="text-2xl tracking-[-0.03em]">Publications</h3>
            <ul className="mt-5 space-y-4">
              {publications.map((p) => (
                <li key={p.title} className="rounded-lg border bg-card p-5">
                  <p className="eyebrow flex items-center gap-2">
                    <BookOpen className="size-3.5 text-primary" /> {p.venue}
                  </p>
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 block font-serif text-lg leading-snug tracking-[-0.02em] hover:text-primary"
                  >
                    {p.title}
                  </a>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {p.authors} · {p.place} · {p.date}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
      <AtAGlance />
    </section>
  );
}
