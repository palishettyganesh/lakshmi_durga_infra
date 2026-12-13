import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductPage } from "@/components/site/products";
import { catalogue } from "@/lib/platform/catalogue";
import { pageHead } from "@/lib/platform/metadata";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = catalogue.find((item) => item[0] === params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => (loaderData ? pageHead(loaderData[1], loaderData[4]) : {}),
  component: RouteComponent,
});

function RouteComponent() {
  return <ProductPage product={Route.useLoaderData()} />;
}
