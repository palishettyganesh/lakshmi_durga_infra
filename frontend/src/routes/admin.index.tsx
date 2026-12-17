import { createFileRoute, redirect } from "@tanstack/react-router";
import { getAdminSession } from "@/lib/platform/admin-auth";
export const Route = createFileRoute("/admin/")({
  beforeLoad: () => {
    throw redirect({ to: getAdminSession() ? "/admin/dashboard" : "/admin/login" });
  },
});
