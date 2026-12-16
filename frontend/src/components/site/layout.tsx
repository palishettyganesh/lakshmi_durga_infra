import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Link2,
  MapPin,
  Menu,
  MessageCircle,
  X,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/platform/data";
import logo from "@/assets/company-logo.asset.json";
import { defaultFooter, useFooterSettings } from "@/lib/platform/footer-settings";
export function Brand() {
  return (
    <div className="brand">
      <img className="company-logo" src={logo.url} alt="Lakshmi Durga company logo" />
      <div>
        <div className="brand-name">LAKSHMI DURGA</div>
        <div className="brand-sub">INFRASTRUCTURE</div>
      </div>
    </div>
  );
}
export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { data } = useFooterSettings();
  const footer = data?.footer ?? defaultFooter;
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
          <div className="mobile-nav-header">
            <Brand />
            <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)}>
              <X size={20} />
            </button>
          </div>
          {(
            [
              ["/", "Home"],
              ["/about", "About Us"],
              ["/services", "Services"],
              ["/projects", "Our Work"],
              ["/products", "Products"],
              ["/contact", "Contact"],
              ["/location", "Location"],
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
            <p className="mt-5">{footer.tagline}</p>
          </div>
          <div>
            <h4>Explore</h4>
            {footer.explore.map((item) => (
              <Link key={item.href} to={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
          <div>
            <h4>Your journey</h4>
            {footer.journey.map((item) => (
              <Link key={item.href} to={item.href}>
                {item.label}
              </Link>
            ))}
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
            <div className="footer-social">
              <h4>Follow us</h4>
              <div className="footer-social-icons" aria-label="Social media profiles">
                <span role="img" aria-label="Instagram profile link to be added">
                  <Instagram size={17} aria-hidden="true" />
                </span>
                <span role="img" aria-label="Facebook profile link to be added">
                  <Facebook size={17} aria-hidden="true" />
                </span>
                <span role="img" aria-label="YouTube channel link to be added">
                  <Youtube size={18} aria-hidden="true" />
                </span>
                <span role="img" aria-label="LinkedIn profile link to be added">
                  <Linkedin size={17} aria-hidden="true" />
                </span>
                <span role="img" aria-label="Other social profile link to be added">
                  <Link2 size={17} aria-hidden="true" />
                </span>
              </div>
              <p className="footer-social-note">Profile links coming soon</p>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {footer.copyright}
          </span>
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
