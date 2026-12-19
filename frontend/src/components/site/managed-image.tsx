import { useQuery } from "@tanstack/react-query";
import type { ImgHTMLAttributes } from "react";
import { apiConfig } from "@/lib/platform/api";
import { optimizedImageUrl, readMedia } from "@/lib/platform/media";

type Props = ImgHTMLAttributes<HTMLImageElement> & { source: string };
export function useManagedImageUrl(source: string) {
  const { data } = useQuery({ queryKey: ["public-media"], enabled: Boolean(apiConfig.baseUrl), queryFn: () => readMedia(), staleTime: 30_000, refetchInterval: 30_000 });
  const record = data?.find((item) => item.source_path === source);
  return record ? optimizedImageUrl(record.cloudinary_url) : source;
}
export function ManagedImage({ source, alt, ...props }: Props) {
  const url = useManagedImageUrl(source);
  return <img {...props} src={url} alt={alt || ""} />;
}
