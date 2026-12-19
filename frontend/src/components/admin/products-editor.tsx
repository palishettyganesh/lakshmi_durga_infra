import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiConfig, httpRequest } from "@/lib/platform/api";
import { catalogue, belongsTo, photoUrl, productGroups } from "@/lib/platform/catalogue";
import { ManagedImage } from "@/components/site/managed-image";
import {
  catalogueEntries,
  catalogueQueryKey,
  publishCatalogue,
  readCatalogue,
  type CatalogueEntry,
} from "@/lib/platform/live-catalogue";

export function ProductsEditor() {
  const [token, setToken] = useState("");
  const [revision, setRevision] = useState(0);
  const [entries, setEntries] = useState<CatalogueEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [unpublishedChanges, setUnpublishedChanges] = useState(false);
  const [imageStatus, setImageStatus] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();

  function update(slug: string, change: Partial<CatalogueEntry>) {
    setUnpublishedChanges(true);
    setEntries((items) =>
      items.map((item) => (item.slug === slug ? { ...item, ...change } : item)),
    );
  }

  function move(slug: string, neighbor: string) {
    setEntries((items) => {
      const first = items.findIndex((item) => item.slug === slug);
      const second = items.findIndex((item) => item.slug === neighbor);
      return items.map((item, index) =>
        index === first
          ? (items[second] ?? item)
          : index === second
            ? (items[first] ?? item)
            : item,
      );
    });
  }

  async function publishImageChange(slug: string, image: string) {
    const nextEntries = entries.map((item) => (item.slug === slug ? { ...item, image } : item));
    setEntries(nextEntries);
    const snapshot = await publishCatalogue({ revision, products: nextEntries }, token);
    setRevision(snapshot.revision);
    setEntries(catalogueEntries(snapshot));
    await queryClient.cancelQueries({ queryKey: catalogueQueryKey });
    queryClient.setQueryData(catalogueQueryKey, snapshot);
    setUnpublishedChanges(false);
  }

  async function uploadImage(slug: string, file: File) {
    if (!token) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setNotice("Choose a JPEG, PNG, or WebP image under 2 MB.");
      return;
    }
    setBusy(true);
    setNotice("");
    setImageStatus((statuses) => ({ ...statuses, [slug]: "Uploading image…" }));
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = () => reject(new Error("The selected image could not be read."));
        reader.readAsDataURL(file);
      });
      const result = await httpRequest<{ path: string }>("/api/v1/products/editor/image", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
        body: JSON.stringify({ data }),
      });
      await publishImageChange(slug, result.path);
      setImageStatus((statuses) => ({
        ...statuses,
        [slug]: "New image uploaded and published to the website.",
      }));
      setNotice(
        "Image uploaded and published. The website will refresh automatically within a few seconds.",
      );
    } catch (error) {
      setImageStatus((statuses) => ({
        ...statuses,
        [slug]: error instanceof Error ? error.message : "Image upload failed.",
      }));
      setNotice(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const credentials = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    try {
      const result = await httpRequest<{ access_token: string; user: { role: string } }>(
        "/api/v1/auth/login",
        {
          method: "POST",
          body: JSON.stringify({
            email: credentials.get("email"),
            password: credentials.get("password"),
          }),
        },
      );
      if (!["owner", "editor"].includes(result.user.role))
        throw new Error("Your account cannot publish catalogue changes.");
      const snapshot = await readCatalogue();
      setEntries(catalogueEntries(snapshot));
      setRevision(snapshot.revision);
      setToken(result.access_token);
      setUnpublishedChanges(false);
      setImageStatus({});
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const snapshot = await publishCatalogue({ revision, products: entries }, token);
      setRevision(snapshot.revision);
      setEntries(catalogueEntries(snapshot));
      await queryClient.cancelQueries({ queryKey: catalogueQueryKey });
      queryClient.setQueryData(catalogueQueryKey, snapshot);
      setUnpublishedChanges(false);
      setImageStatus({});
      setNotice(
        "Published. The website will refresh the product image automatically within a few seconds.",
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Publishing failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!apiConfig.baseUrl) return <p>Connect the Products API to enable catalogue publishing.</p>;

  return (
    <section aria-labelledby="products-editor-title">
      <h2 id="products-editor-title">Products catalogue</h2>
      <p role="status">{notice}</p>
      {!token ? (
        <form onSubmit={login} className="space-y-3">
          <label className="field">
            Editor email
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="field">
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <Button disabled={busy} type="submit">
            Sign in to edit products
          </Button>
        </form>
      ) : (
        <form onSubmit={publish} className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={busy}>
              Publish changes to live website
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const snapshot = await readCatalogue();
                  setEntries(catalogueEntries(snapshot));
                  setRevision(snapshot.revision);
                  setUnpublishedChanges(false);
                  setImageStatus({});
                  setNotice("Reloaded the published catalogue.");
                } catch {
                  setNotice("Could not reload the catalogue. Try again.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Reload published catalogue
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                setToken("");
                setNotice("");
              }}
            >
              Sign out of editor
            </Button>
          </div>
          <fieldset disabled={busy} className="space-y-5">
            {productGroups.map(([label, categories]) => {
              const group = entries.filter((entry) =>
                catalogue.some(
                  (product) => product[0] === entry.slug && belongsTo(product, categories),
                ),
              );
              return (
                <div key={label}>
                  <h3>{label}</h3>
                  {group.map((entry, index) => (
                    <details key={entry.slug} className="my-2 rounded border p-3">
                      <summary className="cursor-pointer">
                        {entry.name}
                        {entry.visible ? "" : " (hidden)"}
                      </summary>
                      <label className="field">
                        Product name
                        <input
                          value={entry.name}
                          required
                          maxLength={160}
                          onChange={(e) => update(entry.slug, { name: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        Description
                        <textarea
                          value={entry.description}
                          required
                          maxLength={1200}
                          onChange={(e) => update(entry.slug, { description: e.target.value })}
                        />
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          checked={entry.visible}
                          onChange={(e) => update(entry.slug, { visible: e.target.checked })}
                        />{" "}
                        Visible on site
                      </label>
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Product image management</p>
                        {entry.image && (
                          <ManagedImage
                            source={entry.image}
                            alt={entry.name}
                            className="h-28 w-40 rounded object-cover"
                          />
                        )}
                        <label className="field">
                          {entry.image?.startsWith("https://res.cloudinary.com/")
                            ? "Replace current custom image (publishes automatically)"
                            : "Upload a new custom image (publishes automatically)"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (file) void uploadImage(entry.slug, file);
                              event.currentTarget.value = "";
                            }}
                          />
                        </label>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={async () => {
                            const defaultProduct = catalogue.find(
                              (product) => product[0] === entry.slug,
                            );
                            if (!defaultProduct) return;
                            setBusy(true);
                            try {
                              await publishImageChange(entry.slug, photoUrl(defaultProduct));
                              setImageStatus((statuses) => ({
                                ...statuses,
                                [entry.slug]:
                                  "Custom image deleted and default image restored on the website.",
                              }));
                              setNotice("Default image restored and published.");
                            } catch (error) {
                              setNotice(
                                error instanceof Error
                                  ? error.message
                                  : "Could not restore the default image.",
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                        >
                          Delete custom image and restore default
                        </Button>
                        <p className="text-xs text-muted-foreground" role="status">
                          {imageStatus[entry.slug] ??
                            (entry.image?.startsWith("https://res.cloudinary.com/")
                              ? "Custom image is selected."
                              : "Default website image is selected.")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {[-1, 1].map((direction) => {
                          const neighbor = group[index + direction];
                          return (
                            <Button
                              key={direction}
                              type="button"
                              variant="outline"
                              disabled={!neighbor}
                              onClick={() => neighbor && move(entry.slug, neighbor.slug)}
                            >
                              {direction < 0 ? "Move up" : "Move down"}
                            </Button>
                          );
                        })}
                      </div>
                    </details>
                  ))}
                </div>
              );
            })}
          </fieldset>
          {unpublishedChanges && (
            <p className="text-sm font-medium text-primary" role="status">
              You have unpublished changes. Click “Publish changes to live website” above.
            </p>
          )}
        </form>
      )}
    </section>
  );
}
