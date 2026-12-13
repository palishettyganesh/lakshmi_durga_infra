import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/leads")({
  head: () => pageHead("Leads Workspace", "Lakshmi Durga Interiors leads frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="leads" />;
}
