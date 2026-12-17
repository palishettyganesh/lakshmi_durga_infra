import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/dashboard")({
  head: () =>
    pageHead("Dashboard Workspace", "Lakshmi Durga Interiors dashboard frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="dashboard" />;
}
