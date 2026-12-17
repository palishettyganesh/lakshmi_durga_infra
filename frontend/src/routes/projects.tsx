import { createFileRoute } from "@tanstack/react-router";
import { ProjectsPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/projects")({
  head: () => pageHead("Our Work & Concepts", "Explore clearly labelled interior design concepts."),
  component: Page,
});
function Page() {
  return <ProjectsPage />;
}
