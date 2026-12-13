import { createFileRoute } from "@tanstack/react-router";
import { ServiceDetail } from "@/components/site/content";
import { services } from "@/lib/platform/data";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/services/$slug")({
  head: ({ params }) => {
    const item = services.find((s) => s.slug === params.slug);
    return pageHead(
      item?.name ?? "Unavailable",
      item?.description ?? "Explore Lakshmi Durga Interiors.",
    );
  },
  component: Page,
});
function Page() {
  const { slug } = Route.useParams();
  return <ServiceDetail slug={slug} />;
}
