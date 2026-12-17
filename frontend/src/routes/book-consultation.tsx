import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/book-consultation")({
  head: () =>
    pageHead(
      "Request a Consultation",
      "Share your requirements and request a design consultation.",
    ),
  component: Page,
});
function Page() {
  return <ContactPage consultation />;
}
