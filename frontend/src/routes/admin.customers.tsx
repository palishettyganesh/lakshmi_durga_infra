import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/customers")({
  head: () =>
    pageHead("Customers Workspace", "Lakshmi Durga Interiors customers frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="customers" />;
}
