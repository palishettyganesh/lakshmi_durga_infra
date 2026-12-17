import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/enquiries")({
  head: () =>
    pageHead("Enquiries Workspace", "Lakshmi Durga Interiors enquiries frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="enquiries" />;
}
