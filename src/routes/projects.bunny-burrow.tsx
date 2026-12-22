import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/portfolio/ProjectCaseStudy";
import { bunnyBurrowCaseStudyProject, projectCaseStudies } from "@/content/portfolio";

const study = projectCaseStudies.bunnyBurrow;
export const Route = createFileRoute("/projects/bunny-burrow")({
  head: () => ({ meta: [
    { title: "Bunny Burrow case study · Chabi Seopa" },
    { name: "description", content: study.headline },
    { property: "og:title", content: "Bunny Burrow case study · Chabi Seopa" },
    { property: "og:description", content: study.headline },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: BunnyBurrowCaseStudyPage,
});
function BunnyBurrowCaseStudyPage() {
  return <ProjectCaseStudy project={bunnyBurrowCaseStudyProject} study={study} />;
}