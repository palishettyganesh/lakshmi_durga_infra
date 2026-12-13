import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/services")({
  head: () =>
    pageHead("Products Workspace", "Manage the Lakshmi Durga Interiors product catalogue."),
  component: Page,
});
function Page() {
  return <AdminPage module="services" />;
}
