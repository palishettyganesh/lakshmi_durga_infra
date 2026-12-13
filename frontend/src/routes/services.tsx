import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/services")({
  head: () =>
    pageHead(
      "Interior Services",
      "Browse wallpapers, flooring, kitchens, ceilings, cupboards and more.",
    ),
  component: Page,
});
function Page() {
  return <ServicesPage />;
}
