import { useQuery } from "@tanstack/react-query";
import { apiConfig, httpRequest } from "./api";
import { serviceShowcase, type ShowcaseService } from "./service-showcase";

export interface ServicesSnapshot {
  revision: number;
  services: ShowcaseService[] | null;
  featured: string | null;
}

export const servicesKey = ["service-catalogue"] as const;
const endpoint = "/api/v1/service-catalogue";

function refreshLegacyCovers(snapshot: ServicesSnapshot): ServicesSnapshot {
  if (!snapshot.services) return snapshot;
  return {
    ...snapshot,
    services: snapshot.services.map((service) => {
      const missingOriginalCover =
        !service.cover && ["portico-ceilings", "canopy-works"].includes(service.slug);
      if (!missingOriginalCover && service.cover?.path !== "/images/services/profile-services.jpg")
        return service;
      const replacement = serviceShowcase.find((item) => item.slug === service.slug)?.cover;
      return replacement ? { ...service, cover: replacement } : service;
    }),
  };
}

export const readServicesEditor = async (token: string) =>
  refreshLegacyCovers(
    await httpRequest<ServicesSnapshot>(endpoint + "/editor", {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
    }),
  );
export const saveServices = (snapshot: ServicesSnapshot, token: string) =>
  httpRequest<ServicesSnapshot>(endpoint + "/editor", {
    method: "PUT",
    headers: { Authorization: "Bearer " + token },
    body: JSON.stringify(snapshot),
  });

export function useLiveServices() {
  const { data, isError } = useQuery({
    queryKey: servicesKey,
    enabled: Boolean(apiConfig.baseUrl),
    queryFn: ({ signal }) => httpRequest<ServicesSnapshot>(endpoint, { signal, cache: "no-store" }),
    select: refreshLegacyCovers,
    refetchInterval: 3000,
  });
  return {
    services: data?.services ?? serviceShowcase,
    featured: data?.services === null ? undefined : data?.featured,
    waiting: Boolean(apiConfig.baseUrl) && !data && !isError,
    unavailable: Boolean(apiConfig.baseUrl) && !data && isError,
  };
}
