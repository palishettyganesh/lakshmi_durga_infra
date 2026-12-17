import { createFileRoute } from "@tanstack/react-router";
import { GalleryPage } from "@/components/site/content";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/gallery")({
  head: () =>
    pageHead(
      "Interior Gallery",
      "Explore material and product imagery from our company catalogue.",
    ),
  component: Page,
});
function Page() {
  return <GalleryPage />;
}
