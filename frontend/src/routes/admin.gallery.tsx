import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/gallery")({
  head: () =>
    pageHead("Gallery Workspace", "Lakshmi Durga Interiors gallery frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="gallery" />;
}
