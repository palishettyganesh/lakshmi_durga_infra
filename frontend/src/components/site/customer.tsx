import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Box, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { images } from "@/lib/platform/data";
import { approveVersion, money } from "@/lib/platform/api";
import { PublicLayout, PageHeader } from "./layout";
import { ManagedImage } from "./managed-image";
export function CustomerPage() {
  const [version, setVersion] = useState(2);
  const [identity, setIdentity] = useState("");
  const [explicit, setExplicit] = useState(false);
  const [approved, setApproved] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [notice, setNotice] = useState("");
  return (
    <PublicLayout>
      <PageHeader
        title="Your space, coming together."
        kicker="My projects"
        description="A customer project portal demonstration. No customer account, approval or project record is securely stored."
      />
      <div className="demo-banner">
        Sample project · DEMO-PR-001 · Demo customer · Demo designer
      </div>
      <section className="section">
        <div className="container-wide review-grid">
          <div>
            <div className="section-heading">
              <div>
                <span className="status-badge">Design review · Sample</span>
                <h2>Living room concept</h2>
              </div>
              <label className="field">
                Design version
                <select
                  value={version}
                  onChange={(e) => {
                    setVersion(Number(e.target.value));
                    setExplicit(false);
                  }}
                >
                  <option value="1">Version 1 — initial concept</option>
                  <option value="2">Version 2 — refined concept</option>
                </select>
              </label>
            </div>
            <ManagedImage source={images.living} alt="Illustrative living-room design preview" />
            <p className="sample-note mt-3">
              Illustrative render. Version comparison is a workflow prototype, not two distinct
              completed designs.
            </p>
            <Button asChild variant="outline" className="my-5">
              <Link to="/products">
                <Box />
                Browse products
              </Link>
            </Button>
            <h2>Design details</h2>
            <p className="text-muted-foreground text-xs leading-7">
              Soft ivory furnishings with warm wood accents. Measurements, material suitability and
              engineering review are not verified.
            </p>
            <div className="grid grid-cols-2 gap-5 mt-6">
              <div className="border-t pt-4">
                <p className="text-xs text-primary mb-2">Evaluation</p>
                <p className="sample-note">Not Reviewed. Professional verification required.</p>
              </div>
              <div className="border-t pt-4">
                <p className="text-xs text-primary mb-2">Consultation</p>
                <p className="sample-note">No appointment confirmed.</p>
              </div>
            </div>
            <h2 className="mt-10">Project journey</h2>
            {[
              "Requirements",
              "Design brief",
              "Design concept",
              "Customer review",
              "Approval",
              "Quotation",
              "Procurement",
              "Execution",
              "Quality review",
              "Handover",
            ].map((s, i) => (
              <div className="timeline-row" key={s}>
                <span className="text-primary text-xs">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <strong className="text-xs">{s}</strong>
                  <p className="sample-note">
                    {i === 3
                      ? "Current demonstration stage"
                      : i < 3
                        ? "Sample stage complete"
                        : "Pending"}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <aside>
            <h2>Your review matters.</h2>
            <p className="sample-note mb-5">
              Approval applies only to the selected version. Opening the design is not approval.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNotice(`Revision feedback prepared for version ${version}. Not sent or stored.`);
                setFeedback("");
              }}
            >
              <label className="field">
                Comments & revision request
                <textarea
                  required
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="What would you like to refine?"
                />
              </label>
              <Button type="submit" variant="outline" className="mt-4 w-full">
                <MessageSquare />
                Request changes
              </Button>
            </form>
            <form
              className="border-t mt-8 pt-7"
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  const result = approveVersion(version, identity, explicit);
                  setApproved(result.version);
                  setNotice(
                    `Version ${version} explicitly approved in demonstration only. No approval was stored securely.`,
                  );
                } catch (err) {
                  setNotice(err instanceof Error ? err.message : "Please confirm approval.");
                }
              }}
            >
              <h3 className="text-2xl">Approve version {version}</h3>
              <label className="field mt-5">
                Your full name
                <input required value={identity} onChange={(e) => setIdentity(e.target.value)} />
              </label>
              <label className="flex items-start gap-3 text-xs leading-6 my-5">
                <input
                  type="checkbox"
                  required
                  checked={explicit}
                  onChange={(e) => setExplicit(e.target.checked)}
                  className="mt-1"
                />
                I explicitly approve design version {version} in this demonstration.
              </label>
              <Button type="submit" className="w-full" disabled={!explicit || !identity.trim()}>
                <CheckCircle2 />
                Approve version {version}
              </Button>
            </form>
            {notice && (
              <p className="text-xs text-success leading-6 mt-5" role="status">
                {notice}
              </p>
            )}
            {approved !== null && (
              <p className="status-badge status-approved mt-4">
                Version {approved} approved · Demo only
              </p>
            )}
            <div className="border-t mt-8 pt-6">
              <h3 className="text-2xl">Quotation</h3>
              <p className="sample-note mt-3">
                No company quotation has been issued. Quotation follows approved scope.
              </p>
              <p className="text-xs mt-3">Unpriced sample: {money(0)}</p>
            </div>
          </aside>
        </div>
      </section>
    </PublicLayout>
  );
}
