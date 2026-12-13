import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ArrowDown, Box, Layers, Leaf, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { images, services, projects } from "@/lib/platform/data";
import { PublicLayout, ContactCTA } from "./layout";
import { ProjectCard, ServiceCard } from "./cards";
import { BeforeAfter } from "./comparison";
export function HomePage() {
  const [slide, setSlide] = useState(0);
  return (
    <PublicLayout>
      <section className="hero">
        <img
          src={[images.living, images.kitchen, images.bedroom][slide]}
          alt="Illustrative contemporary interior with natural wood and soft ivory furnishings"
        />
        <div className="hero-content">
          <div className="eyebrow">Thoughtfully designed. Beautifully lived.</div>
          <h1>
            Transforming Spaces
            <br />
            Into <em>Experiences.</em>
          </h1>
          <p className="hero-copy">
            From the first idea to the finishing touch, we bring your vision to life with thoughtful
            design and a personal approach.
          </p>
          <div className="hero-actions">
            <Button asChild variant="hero">
              <Link to="/projects">
                Explore Our Work <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline">
              <Link to="/book-consultation">
                Book a Consultation <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="hero-bottom">
          <span className="flex items-center gap-2">
            <MapPin size={12} /> VIJAYAWADA, ANDHRA PRADESH
          </span>
          <span className="flex items-center gap-3">
            DISCOVER MORE <ArrowDown size={13} />
          </span>
          <div className="hero-number">
            0{slide + 1}
            <span />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next interior image"
              onClick={() => setSlide((slide + 1) % 3)}
            >
              <ArrowRight />
            </Button>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-wide intro-grid">
          <div>
            <div className="eyebrow text-primary">Welcome to Lakshmi Durga Interiors</div>
            <h2>
              Spaces with purpose.
              <br />
              <em>Interiors with soul.</em>
            </h2>
          </div>
          <div>
            <p className="intro-copy">
              A home should feel like you. At Lakshmi Durga Interiors, we bring together considered
              design, beautiful materials and thoughtful details to create spaces that feel as good
              as they look.
            </p>
            <Link to="/about" className="text-link mt-3">
              GET TO KNOW OUR STUDIO <ArrowUpRight size={15} />
            </Link>
            <div className="intro-rule">
              <span>
                <Layers size={15} className="text-primary" />
                Considered materials
              </span>
              <span>
                <Leaf size={15} className="text-primary" />
                Personal approach
              </span>
              <span>
                <Box size={15} className="text-primary" />
                3D design concepts
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="section section-tinted">
        <div className="container-wide">
          <div className="section-heading">
            <div>
              <div className="eyebrow text-primary">What we do</div>
              <h2>Every detail. Thoughtfully designed.</h2>
            </div>
            <Link to="/services" className="text-link">
              EXPLORE ALL SERVICES <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="image-grid">
            {[services[9], services[4], services[2]].map((s) =>
              s ? <ServiceCard key={s.slug} service={s} /> : null,
            )}
          </div>
          <p className="sample-note mt-5">Service imagery from the company catalogue.</p>
        </div>
      </section>
      <section className="section">
        <div className="container-wide">
          <div className="section-heading">
            <div>
              <div className="eyebrow text-primary">A world of possibilities</div>
              <h2>Inspired spaces. Individual stories.</h2>
            </div>
            <Link to="/projects" className="text-link">
              VIEW OUR WORK <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="image-grid">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
          <p className="sample-note mt-5">
            Illustrative design concepts, not completed company projects. Hero imagery is also
            illustrative.
          </p>
        </div>
      </section>
      <BeforeAfter />
      <section className="studio-band">
        <img src={images.living} alt="Living room design concept" loading="lazy" />
        <div>
          <div className="eyebrow text-bronze">Materials that shape spaces</div>
          <h2>
            Find the right finish.
            <br />
            <em>Make it your own.</em>
          </h2>
          <p>
            Explore architectural materials, interior systems, and exterior finishes in our product
            catalogue.
          </p>
          <Button variant="heroOutline" asChild className="mt-6">
            <Link to="/products">
              Explore Products <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="section">
        <div className="container-wide">
          <div className="section-heading">
            <div>
              <div className="eyebrow text-primary">From vision to reality</div>
              <h2>A considered journey, together.</h2>
            </div>
            <Link className="text-link" to="/process">
              OUR DESIGN PROCESS <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="process-grid">
            {[
              ["01", "Let’s connect", "We listen to your ideas and understand your space."],
              ["02", "Explore & design", "Materials, layouts and concepts shaped around you."],
              [
                "03",
                "Visualise & refine",
                "Experience the design in 3D and fine-tune the details.",
              ],
              ["04", "Bring it to life", "From approved design to a thoughtfully finished space."],
            ].map(([n, title, copy]) => (
              <div className="process-item" key={n}>
                <span className="num">{n}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
