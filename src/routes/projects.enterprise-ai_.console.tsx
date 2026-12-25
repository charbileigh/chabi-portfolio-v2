import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ManualConsole } from "@/components/portfolio/ManualConsole";
import { NavigatorPage } from "@/components/portfolio/NavigatorPage";

const description = "The manual navigation baseline for the Enterprise AI Navigator study: an ordinary menu-and-search console over the same fictional service records the assistant reads.";

export const Route = createFileRoute("/projects/enterprise-ai_/console")({
  head: () => ({
    meta: [
      { title: "Enterprise AI Navigator manual console · Chabi Seopa" },
      { name: "description", content: description },
      { property: "og:title", content: "Enterprise AI Navigator manual console" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConsolePage,
});

function ConsolePage() {
  return <NavigatorPage mainId="navigator-console" skipLabel="Skip to the console" back={{ to: "/projects/enterprise-ai", label: "Back to the case study" }} eyebrow="Enterprise AI Navigator · Manual baseline" title="The same work, without an assistant" lead="An ordinary menu-and-search console over the same fictional records. It is what the assistant is compared against in the usability study." badge="Simplified stand-in · Fictional data" actions={<Button asChild variant="hero"><Link to="/projects/enterprise-ai/study">Try the study <ArrowRight aria-hidden="true" /></Link></Button>}>
    <section aria-label="Manual console" className="mt-8"><ManualConsole /></section>
  </NavigatorPage>;
}
