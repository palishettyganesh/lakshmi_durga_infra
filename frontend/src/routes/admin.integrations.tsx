import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/integrations")({
  head: () =>
    pageHead(
      "Integrations Workspace",
      "Lakshmi Durga Interiors integrations frontend demonstration.",
    ),
  component: Page,
});
function Page() {
  return <AdminPage module="integrations" />;
}
