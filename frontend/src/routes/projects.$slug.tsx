import { createFileRoute } from "@tanstack/react-router";
import { ProjectDetail } from "@/components/site/content";
import { projects } from "@/lib/platform/data";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/projects/$slug")({
  head: ({ params }) => {
    const item = projects.find((s) => s.slug === params.slug);
    return pageHead(
      item?.name ?? "Unavailable",
      item?.description ?? "Explore Lakshmi Durga Interiors.",
    );
  },
  component: Page,
});
function Page() {
  const { slug } = Route.useParams();
  return <ProjectDetail slug={slug} />;
}
