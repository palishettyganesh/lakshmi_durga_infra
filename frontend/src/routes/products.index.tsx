import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "@/components/site/products";
import { pageHead } from "@/lib/platform/metadata";

export const Route = createFileRoute("/products/")({
  head: () => pageHead("Products", "Explore architectural materials and interior finishes."),
  component: ProductsPage,
});
