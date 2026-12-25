import { createFileRoute } from "@tanstack/react-router";
import { NavigatorMonitoring } from "@/components/portfolio/NavigatorMonitoring";

const description = "Response times, fallbacks, tool-selection accuracy and failures for the Enterprise AI Navigator, from one evaluation run on twenty fictional conversations. Cost and user testing are marked as pending.";

export const Route = createFileRoute("/projects/enterprise-ai_/monitoring")({
  head: () => ({
    meta: [
      { title: "Enterprise AI Navigator monitoring · Chabi Seopa" },
      { name: "description", content: description },
      { property: "og:title", content: "Enterprise AI Navigator monitoring" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NavigatorMonitoring,
});
