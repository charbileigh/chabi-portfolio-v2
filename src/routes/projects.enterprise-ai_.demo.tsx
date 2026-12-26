import { createFileRoute } from "@tanstack/react-router";
import { NavigatorDemo } from "@/components/portfolio/NavigatorDemo";

const description = "Try a five-step guided AI demo: service retrieval, contextual follow-ups, restricted access, simulated API failure and stored audit logs. An independent AI engineering project using fictional data, with optional real sign-in.";

export const Route = createFileRoute("/projects/enterprise-ai_/demo")({
  head: () => ({
    meta: [
      { title: "Enterprise AI Navigator demo · Chabi Seopa" },
      { name: "description", content: description },
      { property: "og:title", content: "Enterprise AI Navigator demo" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NavigatorDemo,
});
