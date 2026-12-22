import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/portfolio/ProjectCaseStudy";
import { petalTraceProject, projectCaseStudies, roseQueryProject } from "@/content/portfolio";

const study = projectCaseStudies.petalTrace;

export const Route = createFileRoute("/projects/petal-trace")({
  head: () => ({
    meta: [
      { title: "Petal Trace case study · Chabi Seopa" },
      { name: "description", content: study.headline },
      { property: "og:title", content: "Petal Trace case study · Chabi Seopa" },
      { property: "og:description", content: study.headline },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PetalTraceCaseStudyPage,
});

function PetalTraceCaseStudyPage() {
  return <ProjectCaseStudy project={petalTraceProject} study={study} nextProject={roseQueryProject} />;
}
