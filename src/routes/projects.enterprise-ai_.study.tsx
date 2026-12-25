import { createFileRoute } from "@tanstack/react-router";
import { NavigatorStudy } from "@/components/portfolio/NavigatorStudy";

const description = "A short usability study comparing a manual console, a rule-based assistant and an AI assistant on the same fictional tasks. A practice version is open to everyone.";

export const Route = createFileRoute("/projects/enterprise-ai_/study")({
  validateSearch: (search): { code?: string } => {
    const code = search["code"];
    return typeof code === "string" && /^[a-f0-9]{12,40}$/.test(code) ? { code } : {};
  },
  head: () => ({
    meta: [
      { title: "Enterprise AI Navigator usability study · Chabi Seopa" },
      { name: "description", content: description },
      { property: "og:title", content: "Enterprise AI Navigator usability study" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StudyRoute,
});

function StudyRoute() {
  const { code } = Route.useSearch();
  return code ? <NavigatorStudy code={code} /> : <NavigatorStudy />;
}
