import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/settings")({
  head: () =>
    pageHead("Settings Workspace", "Lakshmi Durga Interiors settings frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="settings" />;
}
