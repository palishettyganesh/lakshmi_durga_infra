import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/testimonials")({
  head: () =>
    pageHead(
      "Testimonials Workspace",
      "Lakshmi Durga Interiors testimonials frontend demonstration.",
    ),
  component: Page,
});
function Page() {
  return <AdminPage module="testimonials" />;
}
