import { createFileRoute } from "@tanstack/react-router";
import { EnterpriseAiCaseStudy } from "@/components/portfolio/EnterpriseAiCaseStudy";
import { enterpriseAiStudy } from "@/content/enterprise-ai";

export const Route = createFileRoute("/projects/enterprise-ai")({
  head: () => ({
    meta: [
      { title: "Enterprise AI Navigator · Independent design study · Chabi Seopa" },
      { name: "description", content: enterpriseAiStudy.summary },
      { property: "og:title", content: "Enterprise AI Navigator · Independent design study" },
      { property: "og:description", content: enterpriseAiStudy.summary },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EnterpriseAiCaseStudy,
});