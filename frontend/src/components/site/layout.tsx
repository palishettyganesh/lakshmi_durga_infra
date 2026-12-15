import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X, MessageCircle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/platform/data";
import logo from "@/assets/company-logo.asset.json";
export function Brand() {
  return (
    <div className="brand">
      <img className="company-logo" src={logo.url} alt="Lakshmi Durga company logo" />
      <div>
        <div className="brand-name">LAKSHMI DURGA</div>
        <div className="brand-sub">INTERIORS</div>
      </div>
    </div>
  );
}
export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <>
      <header className="site-nav">
        <Link to="/" aria-label="Lakshmi Durga Interiors home">
          <Brand />
        </Link>
        {open && (
          <button
            type="button"
            className="mobile-nav-backdrop"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          />
        )}
        <nav className={`nav-links ${open ? "open" : ""}`} aria-label="Main navigation">
          {(
            [
              ["/", "Home"],
              ["/about", "About Us"],
              ["/services", "Services"],
              ["/projects", "Our Work"],
              ["/products", "Products"],
              ["/contact", "Contact"],
            ] as const
          ).map(([to, label]) => (
            <Link
              key={to}
              to={to}
              className={
                pathname === to || (to === "/products" && pathname.startsWith("/products/"))
                  ? "active"
                  : ""
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link className="mobile-nav-cta" to="/book-consultation" onClick={() => setOpen(false)}>
            Book a consultation <ArrowUpRight size={16} />
          </Link>
        </nav>
        <Button asChild variant="hero" className="nav-cta">
          <Link to="/book-consultation">
            Book a Consultation <ArrowUpRight />
          </Link>
        </Button>
        <Button
          className="mobile-menu"
          variant="ghost"
          size="icon"
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <Brand />
            <p className="mt-5">
              Thoughtful interiors. Distinctive spaces.
              <br />
              Designed around the way you live.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/about">Our studio</Link>
            <Link to="/services">Services</Link>
            <Link to="/projects">Our work</Link>
            <Link to="/gallery">Gallery</Link>
          </div>
          <div>
            <h4>Your journey</h4>
            <Link to="/process">Design process</Link>
            <Link to="/products">Products</Link>
            <Link to="/book-consultation">Consultation</Link>
            <Link to="/my-projects">My projects</Link>
            <Link to="/testimonials">Customer feedback</Link>
          </div>
          <div>
            <h4>Let’s connect</h4>
            <p>
              <MapPin size={12} className="inline mr-2" />
              Governorpet, Vijayawada
            </p>
            <a href={`tel:${company.phone}`}>+91 {company.phone}</a>
            <a href={`mailto:${company.email}`}>{company.email}</a>
            <Link to="/contact">
              Contact details <ArrowUpRight size={12} className="inline" />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Lakshmi Durga Interiors. All rights reserved.</span>
          <Link to="/admin/login">Studio administration ↗</Link>
        </div>
      </footer>
      <a
        className="whatsapp"
        href={`https://wa.me/91${company.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Contact Lakshmi Durga Interiors on WhatsApp"
      >
        <MessageCircle size={24} />
      </a>
    </>
  );
}
export function PageHeader({
  title,
  kicker,
  description,
}: {
  title: string;
  kicker: string;
  description: string;
}) {
  return (
    <div className="page-header">
      <div className="breadcrumb">
        <Link to="/">Home</Link> / {kicker}
      </div>
      <div className="eyebrow text-primary">{kicker}</div>
      <h1 className="page-title">{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function ContactCTA() {
  return (
    <section className="cta-band">
      <div>
        <div className="eyebrow text-primary mb-4">Let’s create something beautiful</div>
        <h2>Your space. Our next conversation.</h2>
        <p className="text-xs text-muted-foreground">
          Tell us what you have in mind. We’ll explore the possibilities together.
        </p>
      </div>
      <Button asChild variant="hero">
        <Link to="/book-consultation">
          Book a Consultation <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}
