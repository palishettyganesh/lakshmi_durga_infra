import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/quotations")({
  head: () =>
    pageHead("Quotations Workspace", "Lakshmi Durga Interiors quotations frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="quotations" />;
}
