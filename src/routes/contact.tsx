import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact Our Studio", "Contact Lakshmi Durga Interiors in Vijayawada."),
  validateSearch: (search: Record<string, unknown>): { service?: string } => ({
    service: typeof search["service"] === "string" ? search["service"].trim().slice(0, 300) : "",
  }),
  component: Page,
});
function Page() {
  const { service } = Route.useSearch();
  return <ContactPage requestedService={service ?? ""} />;
}
