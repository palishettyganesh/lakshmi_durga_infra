import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/design-studio")({
  beforeLoad: () => {
    throw redirect({ to: "/products" });
  },
});
