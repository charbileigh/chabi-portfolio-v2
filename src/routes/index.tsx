import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/portfolio/About";
import { AskMe } from "@/components/portfolio/AskMe";
import { Contact } from "@/components/portfolio/Contact";
import { Experience } from "@/components/portfolio/Experience";
import { Hero } from "@/components/portfolio/Hero";
import { useRevealSetup } from "@/components/portfolio/Reveal";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { Welcome, useWelcome } from "@/components/portfolio/Welcome";
import { Work } from "@/components/portfolio/Work";
import { PointerHalo } from "@/components/portfolio/PointerHalo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chabi Seopa · Technical Systems Analyst" },
      {
        name: "description",
        content:
          "Chabi Seopa is a Technical Systems Analyst in Johannesburg with experience across systems analysis, software development, quality assurance, data analysis and systems integration.",
      },
      { property: "og:title", content: "Chabi Seopa · Technical Systems Analyst" },
      {
        property: "og:description",
        content: "Explore Chabi’s professional experience and five portfolio projects, including an independent AI engineering project, requirements traceability, SQL and testing tools.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const welcome = useWelcome();
  useRevealSetup();
  return (
    <div id="top">
      <Welcome open={welcome.open} replay={welcome.replay} onClose={welcome.close} />
      <div hidden={welcome.open} inert={welcome.open}>
      <PointerHalo />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero onReplay={welcome.show} />
        <Work />
        <Experience />
        <About />
        <AskMe />
        <Contact />
      </main>
      </div>
    </div>
  );
}
