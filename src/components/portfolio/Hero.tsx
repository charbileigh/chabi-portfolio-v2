import { ArrowDown, ArrowRight, FileText, MapPin, Pause, Play, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { enterpriseAiStudy } from "@/content/enterprise-ai";
import { CosmosIllustration } from "./CosmosIllustration";
import { NameHearts } from "./NameHearts";
import { Reveal } from "./Reveal";
import { Button } from "@/components/ui/button";
import { currentRole, indexProjects, featuredProjects, profile, portfolioNarrative } from "@/content/portfolio";

const facts = [
  { value: "4+", label: "years in software" },
  { value: String(indexProjects.length + featuredProjects.length + [enterpriseAiStudy].length), label: "portfolio projects" },
  { value: "ISTQB", label: "certified tester" },
  { value: "MCom", label: "research in progress" },
];

const introductionKeywords = /\b(Technical Systems Analyst|software development|quality assurance|working software features|designing workflows|validating integrations|SQL, Python or JavaScript|AI agent configuration|integration and evaluation)\b/g;

export function Hero({ onReplay }: { onReplay: () => void }) {
  const [flowersPaused, setFlowersPaused] = useState(false);
  return (
    <section aria-labelledby="hero-title" className="meeting-inspired-hero relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 paper-glow" aria-hidden="true" />
      <div className="meeting-intro-layout wrap relative grid items-center gap-12 pb-16 pt-14 md:pb-20 md:pt-20">
        <Reveal className="portfolio-introduction">
          <p className="portfolio-arrival eyebrow flex items-center gap-3">
            <span className="h-px w-7 bg-primary" /> {profile.fullName}
          </p>
          <h1 id="hero-title" className="portfolio-arrival display mt-6 text-4xl sm:text-5xl lg:text-6xl">
            Hi, I’m <NameHearts><em className="text-primary">{profile.nickname}.</em></NameHearts>
          </h1>
          <p className="portfolio-arrival portfolio-personality">{portfolioNarrative.personality}</p>
          <div className="portfolio-arrival mt-6 max-w-[54ch] space-y-4 text-[1.08rem] leading-relaxed text-foreground/80">
            {portfolioNarrative.introduction.map(paragraph => (
              <p key={paragraph}>
                {paragraph.split(introductionKeywords).map((part, index) => index % 2 === 1 ? (
                  <NameHearts key={index}><mark className="intro-keyword">{part}</mark></NameHearts>
                ) : part)}
              </p>
            ))}
          </div>
          <div className="portfolio-arrival mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild variant="hero" size="lg">
              <a href="#work">
                Explore my work <ArrowDown />
              </a>
            </Button>
            <Button asChild variant="petal" size="lg">
              <Link to="/cv"><FileText /> One-page CV</Link>
            </Button>
            <a href="#about" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary link-underline">
              A bit about me <ArrowRight className="size-3.5" />
            </a>
            <Button
              variant="ghost"
              size="icon"
              onClick={onReplay}
              aria-label="Replay welcome"
              title="Replay welcome"
              className="text-muted-foreground hover:text-primary"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </Reveal>

        <Reveal delay={160} className="portfolio-artwork meeting-artwork relative mx-auto w-full max-w-[420px]">
          <div className="meeting-tile-field" aria-hidden="true">{Array.from({length: 24}, (_, i) => <span key={i} />)}</div>
          <figure className="cosmos-study relative rounded-sm border bg-parchment shadow-card" data-paused={flowersPaused}>
            <CosmosIllustration />
            <figcaption className="mx-[6%] flex items-baseline justify-between border-t border-border py-3">
              <span className="folio">Fig. 01</span>
              <div className="flex items-center gap-2">
                <i className="font-serif text-lg">Cosmos study</i>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="cosmos-motion-control size-8 rounded-full text-muted-foreground hover:text-primary"
                  aria-label={flowersPaused ? "Play cosmos animation" : "Pause cosmos animation"}
                  onClick={() => setFlowersPaused(value => !value)}
                >
                  {flowersPaused ? <Play className="size-3" /> : <Pause className="size-3" />}
                </Button>
              </div>
            </figcaption>
          </figure>
          <div className="portfolio-artwork-caption relative -mt-px ml-6 mr-[-0.5rem] rounded-b-lg rounded-t-none border bg-card p-4 shadow-lift sm:ml-12">
            <p className="folio flex items-center gap-2">
              <span className="relative flex size-2">
                <span className="relative inline-flex size-2 rounded-full bg-sage-foreground" />
              </span>
              Currently
            </p>
            <p className="mt-2 font-serif text-xl leading-tight">
              {currentRole.title} at {currentRole.company}
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5 text-primary" /> {profile.location}
            </p>
          </div>
        </Reveal>
      </div>

      <div className="wrap relative">
        <Reveal as="dl" className="portfolio-facts grid grid-cols-2 border-y md:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.label} className={`px-1 py-5 md:px-6 ${i > 0 ? "md:border-l" : ""} ${i % 2 === 1 ? "border-l md:border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""}`}>
              <dt className="sr-only">{f.label}</dt>
              <dd>
                <span className="display block text-4xl text-primary">{f.value}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{f.label}</span>
              </dd>
            </div>
          ))}
        </Reveal>
      </div>
      <div className="portfolio-journey wrap">
        <a href="#work" className="portfolio-scroll-cue" aria-label="Scroll to selected projects">
          <svg width="28" height="44" viewBox="0 0 28 44" aria-hidden="true">
            <rect x="1.5" y="1.5" rx="13" width="25" height="41" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle className="scroll-mouse-wheel" cx="14" cy="12" r="2.5" fill="currentColor" />
          </svg>
          <span>{portfolioNarrative.scrollInvitation}</span>
          <ArrowDown className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
