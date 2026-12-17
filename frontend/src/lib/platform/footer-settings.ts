import { useQuery } from "@tanstack/react-query";
import { apiConfig, httpRequest } from "./api";

export interface FooterLink {
  label: string;
  href: string;
}
export interface FooterSettings {
  tagline: string;
  copyright: string;
  explore: FooterLink[];
  journey: FooterLink[];
  socials: {
    instagram: string;
    facebook: string;
    youtube: string;
    linkedin: string;
    other: string;
  };
}
export interface FooterSnapshot {
  revision: number;
  footer: FooterSettings;
}
export const footerSettingsKey = ["published-footer-settings"] as const;
const endpoint = "/api/v1/site-settings/footer";
export const defaultFooter: FooterSettings = {
  tagline: "Thoughtful interiors. Distinctive spaces. Designed around the way you live.",
  copyright: "Lakshmi Durga Interiors. All rights reserved.",
  explore: [
    { label: "Our studio", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Our work", href: "/projects" },
    { label: "Gallery", href: "/gallery" },
  ],
  journey: [
    { label: "Design process", href: "/process" },
    { label: "Products", href: "/products" },
    { label: "Consultation", href: "/book-consultation" },
    { label: "My projects", href: "/my-projects" },
  ],
  socials: {
    instagram: "https://www.instagram.com/interiorslakshmidurga?cnvx=ZGUzd2hrZXgzaGpm",
    facebook: "https://www.facebook.com/share/1CaERTLUwU/",
    youtube: "https://www.youtube.com/@lakshmidurgainteriors6795",
    linkedin: "",
    other: "",
  },
};
export function useFooterSettings() {
  return useQuery({
    queryKey: footerSettingsKey,
    queryFn: async ({ signal }) => {
      const snapshot = await httpRequest<FooterSnapshot>(endpoint, { cache: "no-store", signal });
      return {
        ...snapshot,
        footer: {
          ...defaultFooter,
          ...snapshot.footer,
          socials: { ...defaultFooter.socials, ...snapshot.footer.socials },
        },
      };
    },
    enabled: Boolean(apiConfig.baseUrl),
    refetchInterval: 3000,
  });
}
export const saveFooterSettings = (snapshot: FooterSnapshot, token: string) =>
  httpRequest<FooterSnapshot>(endpoint, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(snapshot),
  });
