import { createFileRoute } from "@tanstack/react-router";
import { CustomerPage } from "@/components/site/customer";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/my-projects")({
  head: () =>
    pageHead(
      "Your Project Review",
      "Review design versions and prepare explicit approval in our demonstration portal.",
    ),
  component: Page,
});
function Page() {
  return <CustomerPage />;
}
