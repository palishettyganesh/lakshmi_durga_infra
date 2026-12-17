import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/employees")({
  head: () =>
    pageHead("Employees Workspace", "Lakshmi Durga Interiors employees frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="employees" />;
}
