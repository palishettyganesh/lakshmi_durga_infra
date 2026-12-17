import { useState } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockApi } from "@/lib/platform/api";
import { services } from "@/lib/platform/data";
export function RequestForm({
  kind,
  requestedService = "",
}: {
  kind: "consultation" | "enquiry" | "feedback";
  requestedService?: string;
}) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  return state === "success" ? (
    <div className="success-panel" role="status">
      <CheckCircle2 className="mx-auto text-success" size={32} />
      <h2>{kind === "consultation" ? "Consultation request prepared" : "Thank you for sharing"}</h2>
      <p className="text-muted-foreground leading-7">
        This is a demonstration. Your details have not been sent or saved permanently.
        {kind === "consultation"
          ? " Appointments are requests until the company confirms them."
          : ""}
      </p>
      <Button variant="outline" className="mt-6" onClick={() => setState("idle")}>
        Start another request
      </Button>
    </div>
  ) : (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        setState("loading");
        try {
          await mockApi.submit(kind, data);
          setState("success");
        } catch (err) {
          setError(err instanceof Error ? err.message : "Please try again.");
          setState("error");
        }
      }}
    >
      <div className="form-grid">
        <label className="field">
          Your name *<input name="name" required autoComplete="name" placeholder="Full name" />
        </label>
        <label className="field">
          Phone number *
          <input
            name="phone"
            type="tel"
            required
            pattern="[+0-9 ()-]{10,16}"
            autoComplete="tel"
            placeholder="Your contact number"
          />
        </label>
        <label className="field">
          Email address{kind === "consultation" ? " *" : ""}
          <input
            name="email"
            type="email"
            required={kind === "consultation"}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </label>
        <label className="field">
          {kind === "feedback" ? "Associated project" : "Interested service"}
          <select key={requestedService} name="service" defaultValue={requestedService}>
            <option value="">Please select</option>
            {requestedService && !services.some((service) => service.name === requestedService) && (
              <option>{requestedService}</option>
            )}
            {services.map((s) => (
              <option key={s.slug}>{s.name}</option>
            ))}
          </select>
        </label>
        {kind !== "feedback" && (
          <>
            <label className="field">
              Property type *
              <select name="propertyType" required>
                <option value="">Please select</option>
                <option>Apartment</option>
                <option>Independent house</option>
                <option>Commercial space</option>
                <option>Office</option>
              </select>
            </label>
            <label className="field">
              Property location
              <input
                name="location"
                placeholder="Area and city"
                required={kind === "consultation"}
              />
            </label>
          </>
        )}
        {kind === "consultation" && (
          <>
            <label className="field">
              Preferred date *
              <input
                type="date"
                name="date"
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </label>
            <label className="field">
              Preferred time *
              <select name="time" required>
                <option value="">Select a preference</option>
                <option>Morning</option>
                <option>Afternoon</option>
                <option>Evening</option>
              </select>
            </label>
            <label className="field">
              Approximate property size
              <input name="size" placeholder="e.g. 1,500 sq ft (optional)" />
            </label>
            <label className="field">
              Budget range
              <input name="budget" placeholder="Your approximate budget (optional)" />
            </label>
          </>
        )}
        <label className="field span-all">
          {kind === "feedback" ? "Your feedback *" : "Tell us about your space *"}
          <textarea
            name="message"
            required
            placeholder={
              kind === "feedback"
                ? "Share your experience"
                : "Your ideas, requirements and anything we should know…"
            }
          />
        </label>
        <div className="span-all demo-banner">
          <Info size={14} />
          Demonstration only. Nothing will be sent or permanently stored.
        </div>
        {state === "error" && (
          <p role="alert" className="span-all text-destructive">
            {error}
          </p>
        )}
        <div className="span-all">
          <Button type="submit" variant="hero" disabled={state === "loading"}>
            {state === "loading" ? (
              <>
                <LoaderCircle className="animate-spin" />
                Preparing request…
              </>
            ) : (
              <>
                {kind === "consultation"
                  ? "Request a Consultation"
                  : kind === "feedback"
                    ? "Submit Feedback"
                    : "Send Enquiry"}
                <ArrowUpRight />
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
