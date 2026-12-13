import { createFileRoute } from "@tanstack/react-router";
import { AdminLogin } from "@/components/admin/workspace";
import { pageHead } from "@/lib/platform/metadata";
export const Route = createFileRoute("/admin/login")({
  head: () => pageHead("Studio Login", "Enter the administrative demonstration workspace."),
  component: AdminLogin,
});
