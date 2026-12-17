import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead("Our Studio", "Discover our interior products and personal design approach."),
  component: Page,
});
function Page() {
  return <AboutPage />;
}
