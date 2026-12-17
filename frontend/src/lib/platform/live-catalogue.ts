import { useQuery } from "@tanstack/react-query";
import { apiConfig, httpRequest } from "./api";
import {
  catalogue,
  galleryProducts,
  productGroups,
  belongsTo,
  photoUrl,
  type Product,
} from "./catalogue";

export interface CatalogueEntry {
  slug: string;
  name: string;
  description: string;
  visible: boolean;
  image?: string | null;
}
export interface CatalogueSnapshot {
  revision: number;
  products: CatalogueEntry[];
}
const endpoint = "/api/v1/products";
export const catalogueQueryKey = ["published-products"] as const;
export const readCatalogue = (signal?: AbortSignal) =>
  httpRequest<CatalogueSnapshot>(endpoint, { cache: "no-store", signal: signal ?? null });

export const publishCatalogue = (snapshot: CatalogueSnapshot, token: string) =>
  httpRequest<CatalogueSnapshot>(endpoint, {
    method: "PUT",
    headers: { Authorization: "Bearer " + token },
    body: JSON.stringify(snapshot),
  });

export function catalogueEntries(snapshot?: CatalogueSnapshot) {
  const entries = new Map(snapshot?.products.map((entry) => [entry.slug, entry]));
  const initial = galleryProducts.map((product) => {
    const [slug, name, , , description] = product;
    const saved = entries.get(slug);
    return saved
      ? { ...saved, image: "image" in saved ? saved.image : photoUrl(product) }
      : { slug, name, description, visible: true, image: photoUrl(product) };
  });
  const order = new Map(snapshot?.products.map((entry, index) => [entry.slug, index]));
  return productGroups.flatMap(([, categories]) =>
    initial
      .filter((entry) =>
        catalogue.some((product) => product[0] === entry.slug && belongsTo(product, categories)),
      )
      .sort(
        (left, right) => (order.get(left.slug) ?? Infinity) - (order.get(right.slug) ?? Infinity),
      ),
  );
}

export function useLiveCatalogue() {
  const { data, isError } = useQuery({
    queryKey: catalogueQueryKey,
    queryFn: ({ signal }) => readCatalogue(signal),
    enabled: Boolean(apiConfig.baseUrl),
    refetchInterval: 3000,
  });
  const waiting = Boolean(apiConfig.baseUrl) && !data;
  const products = waiting
    ? []
    : catalogueEntries(data).flatMap((entry): Product[] => {
        const base = catalogue.find((product) => product[0] === entry.slug);
        return base && entry.visible
          ? [[base[0], entry.name, base[2], entry.image ?? base[3], entry.description]]
          : [];
      });
  return { products, waiting, unavailable: waiting && isError };
}
