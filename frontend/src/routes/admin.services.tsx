import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/services")({
  head: () =>
    pageHead("Services Workspace", "Lakshmi Durga Interiors services frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="services" />;
}
