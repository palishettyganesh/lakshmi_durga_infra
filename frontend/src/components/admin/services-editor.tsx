import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { apiConfig, httpRequest } from "@/lib/platform/api";
import {
  readServicesEditor,
  saveServices,
  type ServicesSnapshot,
} from "@/lib/platform/live-services";
import {
  defaultFeaturedService,
  defaultSupportingServices,
  serviceCategories,
  serviceShowcase,
  type ShowcaseService,
  type ServiceImage,
} from "@/lib/platform/service-showcase";
import { ServicePhoto } from "@/components/site/services-showcase";

const photos = serviceShowcase.flatMap((item) => [
  ...(item.cover ? [item.cover] : []),
  ...item.gallery,
]);
const photoId = (photo: ServiceImage) => photo.path + (photo.crop ?? "");
const opening = [defaultFeaturedService, ...defaultSupportingServices];

function ServiceImageUpload({
  onUpload,
}: {
  onUpload: (data: string, alt: string, target: "cover" | "gallery") => void;
}) {
  const [preview, setPreview] = useState("");
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="my-3 space-y-2">
      <label className="field">
        Upload an approved service photo
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            setPreview("");
            setError("");
            if (!file) return;
            if (
              !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
              file.size > 2 * 1024 * 1024
            ) {
              setError("Choose a JPEG, PNG, or WebP image under 2 MB.");
              return;
            }
            const reader = new FileReader();
            reader.onload = () => setPreview(String(reader.result));
            reader.onerror = () => setError("The selected photo could not be read.");
            reader.readAsDataURL(file);
          }}
        />
      </label>
      {error && <p role="status">{error}</p>}
      {preview && (
        <>
          <img src={preview} alt="Selected upload preview" className="max-h-32 rounded" />
          <label className="field">
            Photo description
            <input value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!alt.trim()}
              onClick={() => onUpload(preview.split(",")[1] ?? "", alt, "cover")}
            >
              Upload as cover
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!alt.trim()}
              onClick={() => onUpload(preview.split(",")[1] ?? "", alt, "gallery")}
            >
              Upload to gallery
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export function ServicesEditor() {
  const [token, setToken] = useState("");
  const [saved, setSaved] = useState<ServicesSnapshot>({
    revision: 0,
    services: null,
    featured: null,
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [slug, setSlug] = useState("");
  const records = saved.services ?? [];

  function load(value: ServicesSnapshot) {
    setSaved(
      value.services === null
        ? {
            ...value,
            featured: defaultFeaturedService,
            services: [
              ...opening.flatMap((id) => serviceShowcase.filter((item) => item.slug === id)),
              ...serviceShowcase.filter((item) => !opening.includes(item.slug)),
            ],
          }
        : value,
    );
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    try {
      await action();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      const session = await httpRequest<{ access_token: string; user: { role: string } }>(
        "/api/v1/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
        },
      );
      if (!["owner", "editor"].includes(session.user.role))
        throw new Error("Your account cannot publish services.");
      load(await readServicesEditor(session.access_token));
      setToken(session.access_token);
    });
  }

  function update(id: string, patch: (item: ShowcaseService) => ShowcaseService) {
    setSaved((old) => ({
      ...old,
      services: (old.services ?? []).map((item) => (item.slug === id ? patch(item) : item)),
    }));
  }

  function move(index: number, amount: number) {
    const reordered = [...records];
    const item = reordered.splice(index, 1)[0];
    if (!item) return;
    reordered.splice(index + amount, 0, item);
    setSaved((old) => ({ ...old, services: reordered }));
  }

  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      if (
        records.some(
          (item) =>
            !item.name.trim() ||
            !item.description.trim() ||
            !item.details.trim() ||
            !item.offerings.some((line) => line.trim()),
        )
      ) {
        throw new Error(
          "Fill in each service title, both descriptions, and at least one offering.",
        );
      }
      const featured = records.some((item) => item.slug === saved.featured && item.published)
        ? saved.featured
        : null;
      load(
        await saveServices(
          {
            ...saved,
            featured,
            services: records.map((item) => ({
              ...item,
              offerings: item.offerings.map((line) => line.trim()).filter(Boolean),
            })),
          },
          token,
        ),
      );
      setNotice("Services saved.");
    });
  }

  if (!apiConfig.baseUrl) return <p>Connect the Services API to enable catalogue publishing.</p>;
  return (
    <section className="space-y-3" aria-label="Individual services editor">
      <h2>Individual services</h2>
      <p role="status">{notice}</p>
      {!token ? (
        <form onSubmit={login}>
          <label className="field">
            Services editor email
            <input name="email" autoComplete="username" type="email" required />
          </label>
          <label className="field">
            Services editor password
            <input name="password" autoComplete="current-password" type="password" required />
          </label>
          <Button type="submit" disabled={busy}>
            Sign in to manage services
          </Button>
        </form>
      ) : (
        <form onSubmit={publish} className="space-y-3">
          <Button type="submit" disabled={busy}>
            Save service catalogue
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void run(async () => load(await readServicesEditor(token)))}
          >
            Reload saved services
          </Button>
          <fieldset disabled={busy} className="space-y-3">
            <label className="field">
              Featured service
              <select
                value={
                  records.some((item) => item.slug === saved.featured && item.published)
                    ? (saved.featured ?? "")
                    : ""
                }
                onChange={(event) =>
                  setSaved((old) => ({ ...old, featured: event.target.value || null }))
                }
              >
                <option value="">Automatic</option>
                {records
                  .filter((item) => item.published)
                  .map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="field">
              New service slug
              <input
                value={slug}
                maxLength={100}
                onChange={(event) => setSlug(event.target.value)}
              />
            </label>
            <Button
              type="button"
              onClick={() => {
                const id = slug.trim().toLowerCase();
                if (
                  !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
                  records.some((item) => item.slug === id)
                ) {
                  setNotice("Enter a unique slug with lowercase letters, numbers and hyphens.");
                  return;
                }
                setSaved((old) => ({
                  ...old,
                  services: [
                    ...records,
                    {
                      slug: id,
                      name: id.replaceAll("-", " "),
                      category: serviceCategories[0],
                      description: "",
                      details: "",
                      offerings: [],
                      gallery: [],
                      published: false,
                    },
                  ],
                }));
                setSlug("");
              }}
            >
              Add service
            </Button>
            {records.map((item, index) => (
              <details key={item.slug} className="rounded border p-3">
                <summary className="cursor-pointer">
                  {item.name}
                  {item.published ? "" : " (unpublished)"}
                </summary>
                <label className="field">
                  Title
                  <input
                    value={item.name}
                    maxLength={300}
                    onChange={(e) =>
                      update(item.slug, (value) => ({ ...value, name: e.target.value }))
                    }
                  />
                </label>
                <label className="field">
                  Category
                  <select
                    value={item.category}
                    onChange={(e) =>
                      update(item.slug, (value) => ({
                        ...value,
                        category: e.target.value as ShowcaseService["category"],
                      }))
                    }
                  >
                    {serviceCategories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Short description
                  <textarea
                    value={item.description}
                    maxLength={300}
                    onChange={(e) =>
                      update(item.slug, (value) => ({ ...value, description: e.target.value }))
                    }
                  />
                </label>
                <label className="field">
                  Full description
                  <textarea
                    value={item.details}
                    maxLength={3000}
                    onChange={(e) =>
                      update(item.slug, (value) => ({ ...value, details: e.target.value }))
                    }
                  />
                </label>
                <label className="field">
                  Offerings, one per line
                  <textarea
                    value={item.offerings.join("\n")}
                    onChange={(e) =>
                      update(item.slug, (value) => ({
                        ...value,
                        offerings: e.target.value.split("\n"),
                      }))
                    }
                  />
                </label>
                <label className="field">
                  Cover photo
                  <select
                    value={item.cover ? photoId(item.cover) : ""}
                    onChange={(e) => {
                      const photo = photos.find((image) => photoId(image) === e.target.value);
                      update(item.slug, ({ cover: _, ...rest }) =>
                        photo ? { ...rest, cover: photo } : rest,
                      );
                    }}
                  >
                    <option value="">Photo pending approval</option>
                    {item.cover &&
                      !photos.some((photo) => photoId(photo) === photoId(item.cover!)) && (
                        <option value={photoId(item.cover)}>{item.cover.alt}</option>
                      )}
                    {photos.map((photo) => (
                      <option key={photoId(photo)} value={photoId(photo)}>
                        {photo.alt}
                      </option>
                    ))}
                  </select>
                </label>
                {item.cover && (
                  <div className="service-detail-photo max-w-48">
                    <ServicePhoto photo={item.cover} />
                  </div>
                )}
                <label className="field">
                  Add gallery photo
                  <select
                    value=""
                    onChange={(e) => {
                      const photo = photos.find((image) => photoId(image) === e.target.value);
                      if (photo)
                        update(item.slug, (value) => ({
                          ...value,
                          gallery: [...value.gallery, photo].slice(0, 12),
                        }));
                    }}
                  >
                    <option value="">Select approved photo</option>
                    {photos
                      .filter(
                        (photo) => !item.gallery.some((image) => photoId(image) === photoId(photo)),
                      )
                      .map((photo) => (
                        <option key={photoId(photo)} value={photoId(photo)}>
                          {photo.alt}
                        </option>
                      ))}
                  </select>
                </label>
                <ServiceImageUpload
                  onUpload={(data, alt, target) => {
                    void run(async () => {
                      if (target === "gallery" && item.gallery.length >= 12)
                        throw new Error("Remove a gallery photo before uploading another.");
                      const photo = await httpRequest<ServiceImage>(
                        "/api/v1/service-catalogue/editor/image",
                        {
                          method: "POST",
                          headers: { Authorization: "Bearer " + token },
                          body: JSON.stringify({ data, alt }),
                        },
                      );
                      update(item.slug, (value) =>
                        target === "cover"
                          ? { ...value, cover: photo }
                          : { ...value, gallery: [...value.gallery, photo] },
                      );
                      setNotice("Photo uploaded. Save the catalogue to publish it.");
                    });
                  }}
                />
                {item.gallery.map((photo) => (
                  <Button
                    key={photoId(photo)}
                    type="button"
                    variant="outline"
                    onClick={() =>
                      update(item.slug, (value) => ({
                        ...value,
                        gallery: value.gallery.filter((image) => photoId(image) !== photoId(photo)),
                      }))
                    }
                  >
                    Remove {photo.alt}
                  </Button>
                ))}
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={item.published}
                      onChange={(e) =>
                        update(item.slug, (value) => ({ ...value, published: e.target.checked }))
                      }
                    />{" "}
                    Published
                  </label>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  Move up
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={index === records.length - 1}
                  onClick={() => move(index, 1)}
                >
                  Move down
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    if (confirm("Delete " + item.name + " from Services?"))
                      setSaved((old) => ({
                        ...old,
                        services: records.filter((value) => value.slug !== item.slug),
                      }));
                  }}
                >
                  Delete service
                </Button>
              </details>
            ))}
          </fieldset>
        </form>
      )}
    </section>
  );
}
