import { createFileRoute } from "@tanstack/react-router";
import { AdminLogin } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/login")({
  head: () =>
    pageHead("Studio Login", "Sign in to the Lakshmi Durga Interiors administration workspace."),
  component: AdminLogin,
});
