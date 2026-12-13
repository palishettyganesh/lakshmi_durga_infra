import { createFileRoute } from "@tanstack/react-router";
import { ShowcaseServiceDetail } from "@/components/site/services-showcase";
import { serviceShowcase } from "@/lib/platform/service-showcase";
import { ServiceDetail } from "@/components/site/content";
import { services } from "@/lib/platform/data";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/services/$slug")({
  head: ({ params }) => {
    const item =
      serviceShowcase.find((service) => service.slug === params.slug) ??
      services.find((s) => s.slug === params.slug);
    return pageHead(
      item?.name ?? "Unavailable",
      item?.description ?? "Explore Lakshmi Durga Interiors.",
    );
  },
  component: Page,
});
function Page() {
  const { slug } = Route.useParams();
  const service = services.find((item) => item.slug === slug);
  return service ? <ServiceDetail slug={slug} /> : <ShowcaseServiceDetail slug={slug} />;
}
