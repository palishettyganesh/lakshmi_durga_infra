import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { httpRequest } from "@/lib/platform/api";
import { getAdminSession } from "@/lib/platform/admin-auth";
import {
  defaultFooter,
  footerSettingsKey,
  saveFooterSettings,
  useFooterSettings,
  type FooterLink,
  type FooterSettings,
} from "@/lib/platform/footer-settings";

const blankLink = (): FooterLink => ({ label: "New link", href: "/" });

function LinksEditor({
  title,
  links,
  onChange,
}: {
  title: string;
  links: FooterLink[];
  onChange: (links: FooterLink[]) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{title}</legend>
      {links.map((link, index) => (
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2" key={index}>
          <input
            aria-label={`${title} link label`}
            value={link.label}
            maxLength={80}
            onChange={(event) =>
              onChange(
                links.map((item, i) =>
                  i === index ? { ...item, label: event.target.value } : item,
                ),
              )
            }
          />
          <input
            aria-label={`${title} link path`}
            value={link.href}
            placeholder="/page"
            maxLength={180}
            onChange={(event) =>
              onChange(
                links.map((item, i) =>
                  i === index ? { ...item, href: event.target.value } : item,
                ),
              )
            }
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange(links.filter((_, i) => i !== index))}
          >
            Delete
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={() => onChange([...links, blankLink()])}>
        Add footer link
      </Button>
    </fieldset>
  );
}

export function SettingsManager() {
  const session = getAdminSession();
  const { data } = useFooterSettings();
  const queryClient = useQueryClient();
  const [footer, setFooter] = useState<FooterSettings>(defaultFooter);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (data) {
      setFooter(data.footer);
      setRevision(data.revision);
    }
  }, [data]);

  async function saveFooter(event: FormEvent) {
    event.preventDefault();
    if (!session) return;
    setBusy(true);
    setNotice("");
    try {
      const saved = await saveFooterSettings({ revision, footer }, session.access_token);
      setFooter(saved.footer);
      setRevision(saved.revision);
      queryClient.setQueryData(footerSettingsKey, saved);
      setNotice("Footer settings published. The website refreshes automatically.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save footer settings.");
    } finally {
      setBusy(false);
    }
  }
  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const values = new FormData(event.currentTarget);
    const current = String(values.get("current") ?? "");
    const next = String(values.get("next") ?? "");
    const confirm = String(values.get("confirm") ?? "");
    if (next !== confirm) {
      setNotice("New password and confirmation do not match.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await httpRequest<void>("/api/v1/auth/change-password", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ current_password: current, new_password: next }),
      });
      event.currentTarget.reset();
      setNotice("Password changed. Sign in again with your new password.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not change password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-10">
      <section>
        <h2>Website footer</h2>
        <p className="text-sm text-muted-foreground mb-5">
          Manage footer text and links. Add, edit, or delete links, then publish.
        </p>
        <form onSubmit={saveFooter} className="space-y-5">
          <label className="field">
            Footer tagline
            <textarea
              value={footer.tagline}
              maxLength={240}
              required
              onChange={(event) => setFooter({ ...footer, tagline: event.target.value })}
            />
          </label>
          <label className="field">
            Copyright text
            <input
              value={footer.copyright}
              maxLength={180}
              required
              onChange={(event) => setFooter({ ...footer, copyright: event.target.value })}
            />
          </label>
          <LinksEditor
            title="Explore links"
            links={footer.explore}
            onChange={(explore) => setFooter({ ...footer, explore })}
          />
          <LinksEditor
            title="Your journey links"
            links={footer.journey}
            onChange={(journey) => setFooter({ ...footer, journey })}
          />
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">Social media links</legend>
            {(
              [
                ["instagram", "Instagram"],
                ["facebook", "Facebook"],
                ["youtube", "YouTube"],
                ["linkedin", "LinkedIn"],
                ["other", "Other social profile"],
              ] as const
            ).map(([key, label]) => (
              <label className="field" key={key}>
                {label}
                <input
                  type="url"
                  inputMode="url"
                  placeholder="https://"
                  value={footer.socials[key]}
                  onChange={(event) =>
                    setFooter({
                      ...footer,
                      socials: { ...footer.socials, [key]: event.target.value },
                    })
                  }
                />
              </label>
            ))}
            <p className="text-xs text-muted-foreground">
              Leave a profile blank to hide its icon from the public footer.
            </p>
          </fieldset>
          <Button type="submit" disabled={busy}>
            Publish footer changes
          </Button>
        </form>
      </section>
      <section>
        <h2>Change administrator password</h2>
        <p className="text-sm text-muted-foreground mb-5">
          Enter your current password, then choose a new password with at least 12 characters.
        </p>
        <form onSubmit={changePassword} className="space-y-4 max-w-md">
          <label className="field">
            Current password
            <input
              name="current"
              type="password"
              autoComplete="current-password"
              minLength={8}
              required
            />
          </label>
          <label className="field">
            New password
            <input
              name="next"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>
          <label className="field">
            Confirm new password
            <input
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </label>
          <Button type="submit" disabled={busy}>
            Change password
          </Button>
        </form>
      </section>
      {notice && (
        <p role="status" className="text-sm text-success">
          {notice}
        </p>
      )}
    </div>
  );
}
