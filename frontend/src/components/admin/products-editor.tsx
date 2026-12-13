import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiConfig, httpRequest } from "@/lib/platform/api";
import { catalogue, belongsTo, productGroups } from "@/lib/platform/catalogue";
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
  const queryClient = useQueryClient();

  function update(slug: string, change: Partial<CatalogueEntry>) {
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
      setNotice("Published. Visitors will see the update automatically.");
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
              Publish catalogue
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
        </form>
      )}
    </section>
  );
}
