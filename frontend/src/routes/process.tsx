import { createFileRoute } from "@tanstack/react-router";
import { ProcessPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/process")({
  head: () => pageHead("Design Process", "Explore the journey from enquiry to final handover."),
  component: Page,
});
function Page() {
  return <ProcessPage />;
}
