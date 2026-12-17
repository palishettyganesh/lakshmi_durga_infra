import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/designs")({
  head: () =>
    pageHead("Designs Workspace", "Lakshmi Durga Interiors designs frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="designs" />;
}
