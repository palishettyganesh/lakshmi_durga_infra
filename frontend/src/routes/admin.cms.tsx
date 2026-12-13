import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/cms")({
  head: () => pageHead("Cms Workspace", "Lakshmi Durga Interiors cms frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="cms" />;
}
