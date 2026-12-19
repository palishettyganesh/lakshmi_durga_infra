import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ArrowDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClientsShowcase, ClientTrustMarquee } from "@/components/ui/clients-showcase";
import { images } from "@/lib/platform/data";
import { PublicLayout } from "./layout";
import { ProductsAndServices } from "./products";
import { CompanySections } from "./company-sections";
import { ParallaxReveal } from "@/components/ui/parallax-reveal";
import { ManagedImage } from "./managed-image";
export function HomePage() {
  const [slide, setSlide] = useState(0);
  return (
    <PublicLayout>
      <section className="hero">
        <ManagedImage
          source={[images.living, images.kitchen, images.bedroom][slide] ?? images.living}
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
          <a href="#products" className="flex items-center gap-3">
            DISCOVER PRODUCTS <ArrowDown size={13} />
          </a>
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
      <ProductsAndServices
        embedded
        afterServices={
          <div className="client-exhibition">
            <ClientsShowcase />
            <ClientTrustMarquee />
          </div>
        }
      />
      <ParallaxReveal />
      <CompanySections />
    </PublicLayout>
  );
}
