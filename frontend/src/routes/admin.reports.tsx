import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/reports")({
  head: () =>
    pageHead("Reports Workspace", "Lakshmi Durga Interiors reports frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="reports" />;
}
