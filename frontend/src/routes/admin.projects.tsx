import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/projects")({
  head: () =>
    pageHead("Projects Workspace", "Lakshmi Durga Interiors projects frontend demonstration."),
  component: Page,
});
function Page() {
  return <AdminPage module="projects" />;
}
