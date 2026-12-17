import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiConfig, httpRequest } from "@/lib/platform/api";
import {
  companySectionsDefaults,
  companySectionsEndpoint,
  companySectionsKey,
  type CompanySectionsData,
  type CompanySectionsSnapshot,
} from "@/lib/platform/company-sections";
import { CompanySections } from "@/components/site/company-sections";

const editor = companySectionsEndpoint + "/editor";
const groups = {
  about: {
    heading: "Main heading",
    introduction: "Introduction",
    journeyHeading: "Journey heading",
    journey: "Journey description",
    image: "Showroom image",
  },
  proprietor: {
    name: "Name",
    designation: "Designation",
    biography: "Biography",
    portrait: "Portrait",
    education: "Education",
  },
  contact: {
    address: "Address",
    primaryPhone: "Primary phone",
    secondaryPhone: "Secondary phone",
    email: "Email",
    whatsapp: "WhatsApp number",
    hours: "Working hours",
    directions: "Directions URL",
    image: "Office image",
    template: "WhatsApp message template",
  },
} as const;
const optional = new Set(["portrait", "education", "secondaryPhone", "hours", "directions"]);
const multiline = new Set(["introduction", "journey", "biography", "address", "template"]);

function EntryList<T extends object>({
  title,
  entries,
  empty,
  labels,
  onChange,
}: {
  title: string;
  entries: T[];
  empty: T;
  labels: Partial<Record<keyof T, string>>;
  onChange: (entries: T[]) => void;
}) {
  function move(index: number, offset: number) {
    const next = [...entries];
    const other = index + offset;
    [next[index], next[other]] = [next[other]!, next[index]!];
    onChange(next);
  }
  return (
    <fieldset className="company-editor-list">
      <legend>{title}</legend>
      {entries.map((entry, index) => (
        <div key={index} className="company-editor-row">
          {(Object.keys(labels) as (keyof T)[]).map((key) => {
            const value = entry[key];
            const update = (value: string | boolean) =>
              onChange(entries.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
            return (
              <label key={String(key)}>
                {labels[key]}
                {typeof value === "boolean" ? (
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(event) => update(event.target.checked)}
                  />
                ) : key === "answer" ? (
                  <textarea
                    required
                    maxLength={3000}
                    value={String(value)}
                    onChange={(event) => update(event.target.value)}
                  />
                ) : (
                  <input
                    required
                    maxLength={180}
                    value={String(value)}
                    onChange={(event) => update(event.target.value)}
                  />
                )}
              </label>
            );
          })}
          <div className="company-editor-actions">
            <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>
              Move up
            </button>
            <button
              type="button"
              disabled={index === entries.length - 1}
              onClick={() => move(index, 1)}
            >
              Move down
            </button>
            <button type="button" onClick={() => onChange(entries.filter((_, i) => i !== index))}>
              Delete
            </button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...entries, { ...empty }])}>
        Add entry
      </button>
    </fieldset>
  );
}

export function CompanySectionsEditor() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState("");
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState(companySectionsDefaults);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const headers = { Authorization: "Bearer " + token };
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    try {
      await action();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The request could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  function load(snapshot: CompanySectionsSnapshot) {
    setRevision(snapshot.revision);
    setDraft(snapshot.content ?? companySectionsDefaults);
  }
  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      const session = await httpRequest<{ access_token: string }>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      load(
        await httpRequest<CompanySectionsSnapshot>(editor, {
          headers: { Authorization: "Bearer " + session.access_token },
        }),
      );
      setToken(session.access_token);
    });
  }
  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const content = {
        ...draft,
        proprietor: { ...draft.proprietor, portrait: draft.proprietor.portrait || null },
      };
      load(
        await httpRequest<CompanySectionsSnapshot>(editor, {
          method: "PUT",
          headers,
          body: JSON.stringify({ revision, content }),
        }),
      );
      await queryClient.invalidateQueries({ queryKey: companySectionsKey });
      setNotice("Company sections published.");
    });
  }
  function upload(group: keyof typeof groups, key: string, file: File) {
    void run(async () => {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 2 * 1024 * 1024
      )
        throw new Error("Choose a JPEG, PNG or WebP image under 2 MB.");
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { path } = await httpRequest<{ path: string }>(
        "/api/v1/service-catalogue/editor/image",
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            data,
            alt: groups[group] && key === "portrait" ? "Proprietor portrait" : "Company photograph",
          }),
        },
      );
      setDraft((old) => ({ ...old, [group]: { ...old[group], [key]: path } }));
    });
  }
  const entry = { title: "", detail: "" };
  const entryLabels = { title: "Title", detail: "Details" };
  return (
    <section className="company-editor">
      <h2>Company sections</h2>
      <p role="status">{notice}</p>
      {!apiConfig.baseUrl ? (
        <p>Connect the company API to edit and publish these sections.</p>
      ) : !token ? (
        <form onSubmit={login}>
          <label>
            Email
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          <button disabled={busy}>Sign in to edit</button>
        </form>
      ) : (
        <>
          <form onSubmit={publish}>
            <fieldset disabled={busy}>
              {(Object.keys(groups) as (keyof typeof groups)[]).map((group) => (
                <fieldset key={group}>
                  <legend>
                    {group === "about"
                      ? "About and journey"
                      : group === "proprietor"
                        ? "Proprietor"
                        : "Contact and WhatsApp"}
                  </legend>
                  {group !== "contact" && (
                    <label>
                      Published
                      <input
                        type="checkbox"
                        checked={draft[group].published}
                        onChange={(event) =>
                          setDraft((old) => ({
                            ...old,
                            [group]: { ...old[group], published: event.target.checked },
                          }))
                        }
                      />
                    </label>
                  )}
                  {Object.entries(groups[group]).map(([key, label]) => {
                    const value = String(
                      (draft[group] as unknown as Record<string, unknown>)[key] ?? "",
                    );
                    const change = (value: string) =>
                      setDraft((old) => ({ ...old, [group]: { ...old[group], [key]: value } }));
                    return (
                      <div key={key}>
                        <label>
                          {label}
                          {multiline.has(key) ? (
                            <textarea
                              required
                              maxLength={3000}
                              value={value}
                              onChange={(e) => change(e.target.value)}
                            />
                          ) : (
                            <input
                              required={!optional.has(key)}
                              type={
                                key === "email" ? "email" : key === "directions" ? "url" : "text"
                              }
                              maxLength={400}
                              pattern={
                                ["primaryPhone", "secondaryPhone", "whatsapp"].includes(key)
                                  ? "[0-9]{10}"
                                  : undefined
                              }
                              value={value}
                              onChange={(e) => change(e.target.value)}
                            />
                          )}
                        </label>
                        {(key === "image" || key === "portrait") && (
                          <label>
                            Upload replacement
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) upload(group, key, file);
                              }}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                  {group === "about" && (
                    <EntryList
                      title="Milestones"
                      entries={draft.about.milestones}
                      empty={entry}
                      labels={entryLabels}
                      onChange={(milestones) =>
                        setDraft((old) => ({ ...old, about: { ...old.about, milestones } }))
                      }
                    />
                  )}
                  {group === "proprietor" && (
                    <EntryList
                      title="Experience"
                      entries={draft.proprietor.experience}
                      empty={entry}
                      labels={entryLabels}
                      onChange={(experience) =>
                        setDraft((old) => ({
                          ...old,
                          proprietor: { ...old.proprietor, experience },
                        }))
                      }
                    />
                  )}
                </fieldset>
              ))}
              <EntryList
                title="FAQs"
                entries={draft.faqs}
                empty={{ question: "", answer: "", published: false }}
                labels={{ question: "Question", answer: "Answer", published: "Published" }}
                onChange={(faqs: CompanySectionsData["faqs"]) =>
                  setDraft((old) => ({ ...old, faqs }))
                }
              />
              <p>
                Template fields: {"{name}, {phone}, {email}, {service}, {requirements}"}. Service
                choices follow the published Services catalogue.
              </p>
              <div className="company-editor-actions">
                <button type="button" onClick={() => setPreview(!preview)}>
                  {preview ? "Hide preview" : "Preview draft"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void run(async () =>
                      load(await httpRequest<CompanySectionsSnapshot>(editor, { headers })),
                    )
                  }
                >
                  Reload published content
                </button>
                <button type="submit">Publish company sections</button>
              </div>
            </fieldset>
          </form>
          {preview && <CompanySections preview={draft} />}
        </>
      )}
    </section>
  );
}
