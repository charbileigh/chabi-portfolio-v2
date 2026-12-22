import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/portfolio/ProjectCaseStudy";
import { bunnyBurrowCaseStudyProject, pinkLoopCaseStudyProject, projectCaseStudies } from "@/content/portfolio";

const study = projectCaseStudies.pinkLoop;
export const Route = createFileRoute("/projects/pink-loop")({
  head: () => ({ meta: [
    { title: "Pink Loop e2e case study · Chabi Seopa" },
    { name: "description", content: study.headline },
    { property: "og:title", content: "Pink Loop e2e case study · Chabi Seopa" },
    { property: "og:description", content: study.headline },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PinkLoopCaseStudyPage,
});
function PinkLoopCaseStudyPage() {
  return <ProjectCaseStudy project={pinkLoopCaseStudyProject} study={study} nextProject={bunnyBurrowCaseStudyProject} />;
}