import { apiConfig, httpRequest } from "./api";
import { getAdminSession } from "./admin-auth";

export interface MediaItem { id: string; section: string; slot_key: string | null; title: string; alt_text: string; cloudinary_url: string; cloudinary_public_id: string; display_order: number; is_active: boolean; source_path?: string | null; updated_at: string | null; }
const token = () => {
  const session = getAdminSession();
  if (!session) throw new Error("Please sign in again.");
  return { Authorization: `Bearer ${session.access_token}` };
};
export const optimizedImageUrl = (url: string) => url.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
export const readMedia = (query = "") => httpRequest<MediaItem[]>(`/api/media${query}`);
export const readMediaEditor = () => httpRequest<MediaItem[]>("/api/media/editor", { headers: token(), cache: "no-store" });
export const uploadMedia = (data: FormData) => httpRequest<MediaItem>("/api/media/upload", { method: "POST", headers: token(), body: data });
export const updateMedia = (id: string, data: FormData) => httpRequest<MediaItem>(`/api/media/${id}`, { method: "PATCH", headers: token(), body: data });
export const deleteMedia = (id: string) => httpRequest<void>(`/api/media/${id}`, { method: "DELETE", headers: token() });
export const mediaEnabled = () => Boolean(apiConfig.baseUrl);
