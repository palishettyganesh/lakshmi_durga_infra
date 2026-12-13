import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/site/home";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Transforming Spaces Into Experiences",
      "Thoughtfully designed interiors, products and decoration in Vijayawada.",
    ),
  component: Page,
});
function Page() {
  return <HomePage />;
}
