import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/audit-logs")({
  head: () =>
    pageHead("Audit Logs Workspace", "Lakshmi Durga Interiors audit-logs frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="audit-logs" />;
}
