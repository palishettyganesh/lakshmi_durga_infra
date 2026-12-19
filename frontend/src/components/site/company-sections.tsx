import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { useCompanySections, type CompanySectionsData } from "@/lib/platform/company-sections";
import { useLiveServices } from "@/lib/platform/live-services";
import { ManagedImage } from "./managed-image";

function RevealWords({ text }: { text: string }) {
  return text.split(/\s+/).map((word, index) => (
    <span key={index}>
      {index > 0 && " "}
      <span
        className="company-reveal-word"
        style={{ "--reveal-delay": Math.min(index, 8) * 80 + "ms" } as CSSProperties}
      >
        {word}
      </span>
    </span>
  ));
}

function Enquiry({ contact }: { contact: CompanySectionsData["contact"] }) {
  const { services } = useLiveServices();
  const [ready, setReady] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = contact.template.replace(
      /\{(name|phone|email|service|requirements)\}/g,
      (_, key: string) => String(data.get(key) ?? "").trim() || "Not provided",
    );
    const number = contact.whatsapp.replace(/\D/g, "");
    window.open(
      "https://wa.me/" +
        (number.length === 10 ? "91" : "") +
        number +
        "?text=" +
        encodeURIComponent(message),
      "_blank",
      "noopener,noreferrer",
    );
    setReady(true);
  }

  return (
    <form className="company-enquiry" onSubmit={submit}>
      <header>
        <MessageCircle aria-hidden="true" size={40} />
        <div>
          <h3>Start a Conversation</h3>
          <p>Connect with our team directly on WhatsApp.</p>
        </div>
      </header>
      <label>
        Your name{" "}
        <input name="name" autoComplete="name" maxLength={120} required pattern=".*\S.*" />
      </label>
      <label>
        Phone number{" "}
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          pattern="\+?[0-9]{8,15}"
          maxLength={20}
        />
      </label>
      <label>
        Email address <small>(optional)</small>
        <input name="email" type="email" autoComplete="email" maxLength={254} />
      </label>
      <label>
        Interested in{" "}
        <select name="service" defaultValue="">
          <option value="">Select a service</option>
          {services
            .filter((service) => service.published)
            .map((service) => (
              <option key={service.slug}>{service.name}</option>
            ))}
          <option>Other / Not Sure</option>
        </select>
      </label>
      <label>
        Project requirements{" "}
        <textarea
          name="requirements"
          rows={4}
          maxLength={1200}
          placeholder="Share your site, scope and preferred timeline."
        />
      </label>
      <button type="submit">
        <MessageCircle size={19} aria-hidden="true" /> Continue on WhatsApp{" "}
        <ArrowRight size={17} aria-hidden="true" />
      </button>
      {ready && (
        <p role="status">Review the prepared message in WhatsApp and send it when you’re ready.</p>
      )}
      <div className="company-benefits">
        <span>
          <Zap size={18} />
          Quick Response
        </span>
        <span>
          <Users size={18} />
          Expert Guidance
        </span>
        <span>
          <ShieldCheck size={18} />
          Project Support
        </span>
      </div>
    </form>
  );
}

function ContactEntry({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="company-contact-entry">
      <span aria-hidden="true">{icon}</span>
      <div>
        <dt>{title}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}

export function CompanySections({ preview }: { preview?: CompanySectionsData }) {
  const live = useCompanySections();
  const { about, proprietor, faqs, contact } = preview ?? live;
  const [active, setActive] = useState<number | null>(0);
  const id = useId();
  const story = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const elements = story.current?.querySelectorAll<HTMLElement>("[data-company-reveal]");
    if (!elements || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset["companyReveal"] = "visible";
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    for (const element of elements) {
      if (element.dataset["companyReveal"] === "visible") continue;
      element.dataset["companyReveal"] = "waiting";
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [about.published, faqs]);

  return (
    <div className="company-story" ref={story}>
      <div className="company-ivory">
        {about.published && (
          <section className="company-wrap" aria-labelledby={id + "-about"}>
            <div className="company-opening">
              <div>
                <p className="company-kicker">About us</p>
                <h2 id={id + "-about"} data-company-reveal="">
                  <RevealWords text={about.heading} />
                </h2>
              </div>
              <p className="company-reveal-copy" data-company-reveal="">
                {about.introduction}
              </p>
            </div>
            <div className="company-journey">
              <figure>
                <ManagedImage
                  source={about.image}
                  alt="Architectural materials showroom concept"
                  loading="lazy"
                  decoding="async"
                />
                {about.image === "/images/company/journey.jpg" && (
                  <figcaption>Showroom concept illustration</figcaption>
                )}
              </figure>
              <div>
                <p className="company-kicker">Our journey</p>
                <h3 data-company-reveal="">
                  <RevealWords text={about.journeyHeading} />
                </h3>
                <p className="company-reveal-copy" data-company-reveal="">
                  {about.journey}
                </p>
                <dl className="company-milestones">
                  {about.milestones.map((entry, i) => (
                    <div key={i}>
                      <dt>{entry.title}</dt>
                      <dd>{entry.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        )}
        {proprietor.published && (
          <section className="company-wrap company-proprietor" aria-labelledby={id + "-proprietor"}>
            {proprietor.portrait && (
              <div className="company-portrait">
                <ManagedImage
                  source={proprietor.portrait}
                  alt={proprietor.name}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}
            <div className="company-proprietor-copy">
              <p className="company-kicker">Meet our proprietor</p>
              <h3 id={id + "-proprietor"}>The vision behind our work.</h3>
              <p className="company-person">
                <strong>{proprietor.name}</strong>
                <em>{proprietor.designation}</em>
              </p>
              <p>{proprietor.biography}</p>
              <p>
                {[
                  proprietor.education,
                  ...proprietor.experience.map((entry) => entry.title + " · " + entry.detail),
                ]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
            </div>
          </section>
        )}
      </div>
      <div className="company-espresso">
        {faqs.some((faq) => faq.published) && (
          <section className="company-wrap company-faq" aria-labelledby={id + "-faq"}>
            <div>
              <p className="company-kicker">FAQ</p>
              <h2 id={id + "-faq"} data-company-reveal="">
                <RevealWords text="Frequently Asked Questions" />
              </h2>
              <p className="company-reveal-copy" data-company-reveal="">
                Find answers about our services, materials and project execution.
              </p>
              <ManagedImage
                source="/images/company/materials.jpg"
                alt="Travertine and timber samples with botanical shadows"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="company-questions">
              {faqs
                .filter((faq) => faq.published)
                .map((faq, index) => (
                  <div
                    className="company-question company-reveal-row"
                    data-company-reveal=""
                    data-open={active === index}
                    key={index}
                    style={
                      { "--reveal-delay": Math.min(index, 6) * 70 + 130 + "ms" } as CSSProperties
                    }
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={active === index}
                        aria-controls={id + "-answer-" + index}
                        onClick={() => setActive(active === index ? null : index)}
                      >
                        {faq.question}
                        {active === index ? <Minus size={18} /> : <Plus size={18} />}
                      </button>
                    </h3>
                    <div
                      className="company-answer"
                      id={id + "-answer-" + index}
                      aria-hidden={active !== index}
                    >
                      <div>
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
        <section className="company-wrap company-contact" aria-labelledby={id + "-contact"}>
          <div>
            <p className="company-kicker">Get in touch</p>
            <h2 id={id + "-contact"}>Let’s build something extraordinary.</h2>
            <p>Tell us about your project and what you want your space to do.</p>
            <dl>
              <ContactEntry icon={<MapPin size={20} />} title="Visit our office">
                {contact.address}
              </ContactEntry>
              <ContactEntry icon={<Phone size={20} />} title="Call us">
                <a href={"tel:+91" + contact.primaryPhone}>+91 {contact.primaryPhone}</a>
                {contact.secondaryPhone && (
                  <>
                    {" "}
                    · <a href={"tel:+91" + contact.secondaryPhone}>+91 {contact.secondaryPhone}</a>
                  </>
                )}
              </ContactEntry>
              <ContactEntry icon={<Mail size={20} />} title="Email us">
                <a href={"mailto:" + contact.email}>{contact.email}</a>
              </ContactEntry>
              {contact.hours && (
                <ContactEntry icon={<Clock size={20} />} title="Working hours">
                  {contact.hours}
                </ContactEntry>
              )}
            </dl>
            {contact.directions && (
              <a
                className="company-directions"
                href={contact.directions}
                target="_blank"
                rel="noreferrer"
              >
                Get directions <ArrowRight size={16} />
              </a>
            )}
            <figure>
              <ManagedImage
                source={contact.image}
                alt="Studio reception concept"
                loading="lazy"
                decoding="async"
              />
              {contact.image === "/images/company/office.jpg" && (
                <figcaption>Studio concept illustration</figcaption>
              )}
            </figure>
          </div>
          <Enquiry contact={contact} />
        </section>
      </div>
    </div>
  );
}
