import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/portfolio/About";
import { AskMe } from "@/components/portfolio/AskMe";
import { AtAGlance, Contact } from "@/components/portfolio/Contact";
import { Experience } from "@/components/portfolio/Experience";
import { Hero } from "@/components/portfolio/Hero";
import { useRevealSetup } from "@/components/portfolio/Reveal";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { Welcome, useWelcome } from "@/components/portfolio/Welcome";
import { Work } from "@/components/portfolio/Work";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chabi Seopa · Systems, data & AI delivery" },
      {
        name: "description",
        content:
          "Chabi Seopa is a Technical Systems Analyst working toward AI forward deployed engineering. Explore five projects spanning requirements, data, testing and user-focused delivery.",
      },
      { property: "og:title", content: "Chabi Seopa · Systems, data & AI delivery" },
      {
        property: "og:description",
        content: "Five projects showing the requirements, data, testing and user-focused delivery foundations behind Chabi’s AI forward deployed engineering goal.",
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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-background focus:px-4 focus:py-2">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero onReplay={welcome.show} />
        <Work />
        <About />
        <AskMe />
        <Experience />
        <AtAGlance />
        <Contact />
      </main>
      </div>
    </div>
  );
}
