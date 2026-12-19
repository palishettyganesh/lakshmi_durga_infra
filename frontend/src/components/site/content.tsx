import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, X, Search, MapPin, Phone, Mail, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { services, projects, company, processSteps, images } from "@/lib/platform/data";
import { PublicLayout, PageHeader, ContactCTA } from "./layout";
import { ServiceCard, ProjectCard } from "./cards";
import { RequestForm } from "./forms";
import { ManagedImage } from "./managed-image";
export function AboutPage() {
  return (
    <PublicLayout>
      <PageHeader
        title="Considered design. Personal spaces."
        kicker="About our studio"
        description="Lakshmi Durga Interiors brings together interior products, decoration and design solutions in Vijayawada."
      />
      <section className="section">
        <div className="container-wide intro-grid">
          <ManagedImage source={images.living} alt="Illustrative living-room design" />
          <div>
            <div className="eyebrow text-primary">Our philosophy</div>
            <h2>
              A space that feels
              <br />
              <em>like you.</em>
            </h2>
            <p className="intro-copy">
              Our catalogue spans wallpapers, flooring, window blinds, ceilings, profile doors,
              modular kitchens, cupboards and greenery. We help you explore materials and finishes
              as part of a considered interior.
            </p>
            <p className="intro-copy mt-4">
              The supplied company profile also introduces Lakshmi Durga Infra Structure, led by
              proprietor I. Nagaraju, with interior and exterior services.
            </p>
            <p className="sample-note mt-4">
              Company dates in the supplied profile differ; no founding year or experience claims
              are displayed.
            </p>
          </div>
        </div>
      </section>
      <section className="section section-tinted">
        <div className="container-wide">
          <div className="eyebrow text-primary">Our approach</div>
          <h2>Materials. People. Possibilities.</h2>
          <div className="process-grid">
            {["Listen first", "Explore materials", "Visualise together", "Refine the details"].map(
              (s, i) => (
                <div className="process-item" key={s}>
                  <span className="num">0{i + 1}</span>
                  <h3>{s}</h3>
                  <p>
                    {
                      [
                        "Every conversation begins with your requirements.",
                        "Discover the products in our company catalogue.",
                        "Review the concept before moving to execution.",
                        "Discuss finishing choices with the company team.",
                      ][i]
                    }
                  </p>
                </div>
              ),
            )}
          </div>
        </div>
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
export function ServicesPage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = services.filter(
    (s) =>
      (category === "All" || s.category === category) &&
      s.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <PublicLayout>
      <PageHeader
        title="Beautiful spaces begin with the details."
        kicker="Our services"
        description="Explore interior products and solutions from our company catalogue. Materials, finishes and details for the spaces you call your own."
      />
      <section className="section">
        <div className="container-wide">
          <div className="filter-row">
            {["All", "Interiors", "Walls", "Flooring", "Greenery", "Finishes"].map((c) => (
              <Button
                key={c}
                variant={c === category ? "default" : "ghost"}
                size="sm"
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
            <input
              className="search-input ml-auto max-w-60"
              placeholder="Search services"
              aria-label="Search services"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="image-grid">
            {filtered.map((s) => (
              <ServiceCard key={s.slug} service={s} />
            ))}
          </div>
          {!filtered.length && (
            <div className="empty-state">
              <Search className="mx-auto" />
              <h2>No matching services</h2>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
          <p className="sample-note mt-7">
            Service photographs sourced from the supplied company catalogue. Interior decoration
            image is illustrative.
          </p>
        </div>
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
export function ServiceDetail({ slug }: { slug: string }) {
  const s = services.find((s) => s.slug === slug);
  if (!s)
    return (
      <PublicLayout>
        <PageHeader
          title="Service not found"
          kicker="Services"
          description="This service is not in our current catalogue."
        />
        <Link to="/services" className="text-link m-10">
          Back to services
        </Link>
      </PublicLayout>
    );
  return (
    <PublicLayout>
      <PageHeader title={s.name} kicker={s.category} description={s.description} />
      <section className="section">
        <div className="container-wide">
          <ManagedImage className="detail-image" source={s.image} alt={s.name} />
          <div className="detail-grid">
            <div>
              <h2>Make it part of your space.</h2>
              <p>
                Explore {s.name.toLowerCase()} from our company catalogue. Discuss your room
                requirements, preferred finish and material options with our team.
              </p>
              <h2>Materials & finishes</h2>
              <p>
                Availability, installation requirements and pricing are confirmed during
                consultation. Ask to see available samples and specifications.
              </p>
              <h2>Frequently asked questions</h2>
              {[
                [
                  "Can I see material samples?",
                  "Contact the company to discuss available samples and finishes.",
                ],
                [
                  "How is the cost calculated?",
                  "A quotation is prepared around confirmed measurements, selected materials and the agreed scope.",
                ],
                [
                  "Can this be tailored to my space?",
                  "Share your requirements at consultation so the team can advise on suitable options.",
                ],
              ].map(([q, a]) => (
                <details className="py-4 border-b" key={q}>
                  <summary className="cursor-pointer text-sm">{q}</summary>
                  <p className="text-xs mt-3">{a}</p>
                </details>
              ))}
            </div>
            <aside>
              <h2>Start a conversation.</h2>
              <p>Tell us about your space and the finish you have in mind.</p>
              <Button variant="hero" asChild className="mt-5">
                <Link to="/contact">
                  Enquire about this service <ArrowUpRight />
                </Link>
              </Button>
              <p className="sample-note mt-5">
                Image from company catalogue; not a verified completed project.
              </p>
            </aside>
          </div>
          <h2 className="mt-16">Explore related services</h2>
          <div className="image-grid mt-8">
            {services
              .filter((x) => x.slug !== slug && x.category === s.category)
              .slice(0, 3)
              .map((x) => (
                <ServiceCard key={x.slug} service={x} />
              ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
export function ProjectsPage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = projects.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <PublicLayout>
      <PageHeader
        title="A collection of possibilities."
        kicker="Our work"
        description="Explore illustrative interior concepts. Verified completed-project stories will be added after the company confirms individual project details."
      />
      <section className="section">
        <div className="container-wide">
          <div className="filter-row">
            {[
              "All",
              "Residential",
              "Commercial",
              "Kitchen",
              "Bedroom",
              "Living Room",
              "Office",
              "Custom Interiors",
            ].map((c) => (
              <Button
                key={c}
                size="sm"
                variant={category === c ? "default" : "ghost"}
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
            <input
              className="search-input max-w-60"
              aria-label="Search projects"
              placeholder="Search concepts"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="image-grid">
            {filtered.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
          {!filtered.length && (
            <div className="empty-state">
              <h2>No concepts in this selection yet.</h2>
              <Button
                variant="outline"
                onClick={() => {
                  setCategory("All");
                  setSearch("");
                }}
              >
                View all concepts
              </Button>
            </div>
          )}
          <p className="sample-note mt-6">
            Generated concept imagery. No completion, client or location claims.
          </p>
        </div>
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
export function ProjectDetail({ slug }: { slug: string }) {
  const p = projects.find((p) => p.slug === slug);
  return (
    <PublicLayout>
      <PageHeader
        title={p?.name ?? "Concept unavailable"}
        kicker={p?.category ?? "Our work"}
        description={p?.description ?? "Please explore the available design concepts."}
      />
      {p && (
        <section className="section">
          <div className="container-wide">
            <ManagedImage source={p.image} className="detail-image" alt={p.name} />
            <div className="detail-grid">
              <div>
                <h2>The concept</h2>
                <p>
                  {p.description} This illustrative concept is a starting point for a design
                  conversation, not a completed company project.
                </p>
                <h2>Material direction</h2>
                <div className="swatches">
                  <span className="swatch swatch-ivory" title="Ivory" />
                  <span className="swatch swatch-bronze" title="Bronze" />
                  <span className="swatch swatch-charcoal" title="Charcoal" />
                </div>
                <p>
                  Final material specifications, budget and measurements require individual
                  consultation.
                </p>
              </div>
              <aside>
                <h2>Make it your own.</h2>
                <Button variant="hero" asChild>
                  <Link to="/book-consultation">
                    Discuss your project <ArrowUpRight />
                  </Link>
                </Button>
                <Button variant="outline" asChild className="mt-4">
                  <Link to="/products">
                    Browse products <Box />
                  </Link>
                </Button>
              </aside>
            </div>
            <h2 className="mt-14">More inspiration</h2>
            <div className="image-grid mt-7">
              {projects
                .filter((x) => x.slug !== slug)
                .map((x) => (
                  <ProjectCard key={x.slug} project={x} />
                ))}
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
export function ProcessPage() {
  return (
    <PublicLayout>
      <PageHeader
        title="From your first idea to the final detail."
        kicker="Our design process"
        description="A collaborative journey with clear review points. The scope and schedule are agreed with the company for your individual project."
      />
      <section className="section">
        <div className="container-wide">
          <div className="process-grid">
            {processSteps.map((step, i) => (
              <div className={`process-item ${i === 5 ? "bg-secondary p-5" : ""}`} key={step}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{step}</h3>
                <p>
                  {
                    [
                      "Share the space and goals you have in mind.",
                      "Discuss your preferences and requirements.",
                      "Review the existing space with the team.",
                      "Record dimensions and practical constraints.",
                      "Explore the layout, materials and mood.",
                      "Review the proposed space through a visual concept.",
                      "Share feedback on the design version.",
                      "Discuss and refine requested changes.",
                      "Explicitly approve a specific design version.",
                      "Review a quotation based on agreed scope.",
                      "Coordinate the approved work with the team.",
                      "Review the finished space and handover details.",
                    ][i]
                  }
                </p>
                <p className="mt-3">
                  <strong>Output:</strong>{" "}
                  {
                    [
                      "Enquiry brief",
                      "Consultation notes",
                      "Site observations",
                      "Measurement brief",
                      "Design concept",
                      "Visual preview",
                      "Customer comments",
                      "Revised version",
                      "Approval record",
                      "Quotation",
                      "Progress updates",
                      "Handover record",
                    ][i]
                  }
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
export function GalleryPage() {
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<number | null>(null);
  const gallery = services.map((s) => ({
    image: s.image,
    name: s.name,
    category: s.category,
    slug: s.slug,
  }));
  const filtered = gallery.filter((s) => category === "All" || s.category === category);
  return (
    <PublicLayout>
      <PageHeader
        title="Textures, details & inspiration."
        kicker="Gallery"
        description="Browse product and interior imagery from our supplied catalogue, alongside clearly identified design concepts."
      />
      <section className="section">
        <div className="container-wide">
          <div className="filter-row">
            {["All", "Interiors", "Walls", "Flooring", "Greenery", "Finishes"].map((c) => (
              <Button
                key={c}
                size="sm"
                variant={category === c ? "default" : "ghost"}
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
          </div>
          <div className="image-grid">
            {filtered.map((g, i) => (
              <article className="image-card" key={g.slug}>
                <Button
                  variant="ghost"
                  className="w-full h-auto p-0"
                  onClick={() => setSelected(i)}
                  aria-label={`Open ${g.name} photograph`}
                >
                  <div className="image-wrap w-full">
                    <ManagedImage source={g.image} alt={g.name} loading="lazy" />
                  </div>
                </Button>
                <h3>{g.name}</h3>
                <Link className="text-link" to="/services/$slug" params={{ slug: g.slug }}>
                  Explore service <ArrowUpRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      {selected !== null && filtered[selected] && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image"
          onClick={() => setSelected(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSelected(null);
          }}
        >
          <Button
            className="lightbox-close"
            variant="heroOutline"
            size="icon"
            autoFocus
            aria-label="Close image"
            onClick={() => setSelected(null)}
          >
            <X />
          </Button>
          <ManagedImage source={filtered[selected]?.image ?? images.living} alt={filtered[selected]?.name} />
          <p className="text-hero-foreground mt-4">
            {filtered[selected]?.name} · Catalogue imagery
          </p>
          <div className="flex gap-3 mt-3">
            <Button
              variant="heroOutline"
              onClick={(e) => {
                e.stopPropagation();
                setSelected((selected - 1 + filtered.length) % filtered.length);
              }}
            >
              Previous
            </Button>
            <Button
              variant="heroOutline"
              onClick={(e) => {
                e.stopPropagation();
                setSelected((selected + 1) % filtered.length);
              }}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
export function ContactPage({
  consultation = false,
  requestedService = "",
}: {
  consultation?: boolean;
  requestedService?: string;
}) {
  return (
    <PublicLayout>
      <PageHeader
        title={consultation ? "Your next chapter starts here." : "Let’s talk about your space."}
        kicker={consultation ? "Book a consultation" : "Contact us"}
        description={
          consultation
            ? "Share your ideas and preferred time. A consultation is a request until confirmed by the company."
            : "From a single detail to a complete interior, we’d love to hear what you have in mind."
        }
      />
      <section className="section">
        <div className="container-wide form-layout">
          <aside className="form-aside">
            <h2>
              Good design starts
              <br />
              <em>with a conversation.</em>
            </h2>
            <p className="text-xs mt-5">
              <MapPin size={16} className="text-primary mb-2" />
              Governorpet, Vijayawada, Andhra Pradesh
            </p>
            <p className="text-xs mt-5">
              Company profile address:
              <br />
              {company.profileAddress}
            </p>
            <a className="text-link mt-5" href={`tel:${company.phone}`}>
              <Phone size={14} />
              +91 {company.phone}
            </a>
            <br />
            <a className="text-link mt-3" href={`mailto:${company.email}`}>
              <Mail size={14} />
              {company.email}
            </a>
            <p className="sample-note mt-6">
              Opening hours and Governorpet showroom address: please confirm by phone.
            </p>
            <a
              className="text-link"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.profileAddress)}`}
              target="_blank"
              rel="noreferrer"
            >
              View company profile address on Maps <ArrowUpRight size={14} />
            </a>
          </aside>
          <RequestForm
            kind={consultation ? "consultation" : "enquiry"}
            requestedService={requestedService}
          />
        </div>
      </section>
    </PublicLayout>
  );
}
export function TestimonialsPage() {
  return (
    <PublicLayout>
      <PageHeader
        title="Real spaces. Honest experiences."
        kicker="Customer feedback"
        description="Customer reviews are displayed only after permission and verification. We do not use invented testimonials or ratings."
      />
      <section className="section">
        <div className="container-wide">
          <div className="empty-state">
            <h2>Customer stories are being curated.</h2>
            <p>There are no verified reviews published yet.</p>
          </div>
          <div className="max-w-3xl mx-auto mt-16">
            <h2>Share your experience.</h2>
            <RequestForm kind="feedback" />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
