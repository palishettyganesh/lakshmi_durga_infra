import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/appointments")({
  head: () =>
    pageHead(
      "Appointments Workspace",
      "Lakshmi Durga Interiors appointments frontend demonstration.",
    ),
  component: Page,
});
function Page() {
  return <AdminPage module="appointments" />;
}
