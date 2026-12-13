import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact Our Studio", "Contact Lakshmi Durga Interiors in Vijayawada."),
  component: Page,
});
function Page() {
  return <ContactPage />;
}
