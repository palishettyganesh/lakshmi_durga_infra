import { createFileRoute, Outlet, useMatch } from "@tanstack/react-router";
import { ServicesShowcase } from "@/components/site/services-showcase";
import { ContactCTA, PublicLayout } from "@/components/site/layout";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/services")({
  head: () =>
    pageHead(
      "Interior Services",
      "Explore glazing, ceilings, interior finishes, partitions, and electrical work.",
    ),
  component: Page,
});
function Page() {
  const detail = useMatch({ from: "/services/$slug", shouldThrow: false });
  if (detail) return <Outlet />;
  return (
    <PublicLayout>
      <ServicesShowcase standalone />
      <ContactCTA />
    </PublicLayout>
  );
}
