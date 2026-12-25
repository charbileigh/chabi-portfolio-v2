import { createFileRoute } from "@tanstack/react-router";
import { NavigatorDemo } from "@/components/portfolio/NavigatorDemo";

const description = "A demo of the Enterprise AI Navigator design: an AI model proposes one tool call, permission checks decide the result, and each decision is written to a tenant-scoped audit log, with optional real sign-in. Fictional data.";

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
