import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/portfolio/ProjectCaseStudy";
import { bunnyBurrowCaseStudyProject, projectCaseStudies, roseQueryProject } from "@/content/portfolio";

const study = projectCaseStudies.roseQuery;

export const Route = createFileRoute("/projects/rose-query")({
  head: () => ({
    meta: [
      { title: "Rose Query case study · Chabi Seopa" },
      { name: "description", content: study.headline },
      { property: "og:title", content: "Rose Query case study · Chabi Seopa" },
      { property: "og:description", content: study.headline },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoseQueryCaseStudyPage,
});

function RoseQueryCaseStudyPage() {
  return <ProjectCaseStudy project={roseQueryProject} study={study} nextProject={bunnyBurrowCaseStudyProject} />;
}
