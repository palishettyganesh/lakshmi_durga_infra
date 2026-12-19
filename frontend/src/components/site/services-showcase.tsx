import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  defaultFeaturedService,
  type ServiceImage,
  type ShowcaseService,
} from "@/lib/platform/service-showcase";
import { useLiveServices } from "@/lib/platform/live-services";
import { ContactCTA, PageHeader, PublicLayout } from "./layout";
import { ManagedImage } from "./managed-image";

export function ServicePhoto({ photo }: { photo?: ServiceImage }) {
  const [failed, setFailed] = useState<string>();
  if (!photo || failed === photo.path)
    return <div className="service-image-placeholder">Photo pending approval</div>;
  return (
    <ManagedImage
      source={photo.path}
      onError={() => setFailed(photo.path)}
      alt={photo.alt}
      loading="lazy"
      decoding="async"
      style={photo.crop ? { objectViewBox: "inset(" + photo.crop + ")" } : undefined}
    />
  );
}

const serviceScrollStep = 245;
const mobileGalleryQuery = "(max-width: 768px)";

export function ServicesShowcase({ standalone = false }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const stickyInset = useRef(0);
  const composition = useRef<HTMLDivElement>(null);
  const previousFrames = useRef(new Map<string, DOMRect>());
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { services, featured: configured, waiting, unavailable } = useLiveServices();
  const published = services.filter((service) => service.published);
  const featured =
    published.find((service) => service.slug === (configured ?? defaultFeaturedService)) ??
    published[0];
  const catalogue = featured
    ? [featured, ...published.filter((service) => service !== featured)]
    : [];
  const last = Math.max(0, catalogue.length - 1);
  const index = Math.min(activeIndex, last);
  const active = catalogue[index];
  const offsets = [-1, 1, 2];
  const positions = ["left", "upper-right", "lower-right"];

  // The page scroll changes the selection, while each image frame stays in place.
  useEffect(() => {
    const root = section.current;
    const inner = stage.current;
    if (!root || !inner) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia(mobileGalleryQuery);
    let frame = 0;
    function update() {
      frame = 0;
      if (motion.matches) return;
      const progress = Math.round(
        (stickyInset.current - root!.getBoundingClientRect().top) / serviceScrollStep,
      );
      setActiveIndex(Math.max(0, Math.min(last, progress)));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      // Let a tall mobile composition scroll into view before it pins.
      stickyInset.current = mobile.matches
        ? Math.min(0, window.innerHeight - inner!.offsetHeight)
        : 0;
      inner!.style.setProperty("--service-sticky-top", stickyInset.current + "px");
      schedule();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", measure);
    motion.addEventListener("change", measure);
    measure();
    return () => {
      if (frame) cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", measure);
      motion.removeEventListener("change", measure);
      observer.disconnect();
    };
  }, [last]);

  // Reuse the outgoing image's geometry as it changes slots. Each frame clips
  // its own motion so the composition and active image never slide away.
  useLayoutEffect(() => {
    const elements = composition.current?.querySelectorAll<HTMLElement>("[data-gallery-image]");
    if (!elements) return;
    const nextFrames = new Map<string, DOMRect>();
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = matchMedia(mobileGalleryQuery).matches;
    const stage = composition.current?.getBoundingClientRect();
    elements.forEach((element) => {
      const key = element.dataset["galleryImage"];
      if (!key) return;
      if (mobile) element.getAnimations().forEach((animation) => animation.cancel());
      const rect = element.getBoundingClientRect();
      const next =
        mobile && stage
          ? new DOMRect(rect.left - stage.left, rect.top - stage.top, rect.width, rect.height)
          : rect;
      const previous = previousFrames.current.get(key);
      nextFrames.set(key, next);
      const image = element.querySelector("img");
      if (reducedMotion || !image || !previousFrames.current.size) return;
      if (mobile && previous) {
        const x = previous.left + previous.width / 2 - next.left - next.width / 2;
        const y = previous.top + previous.height / 2 - next.top - next.height / 2;
        const scale = Math.min(previous.width / next.width, previous.height / next.height);
        element.animate(
          [
            {
              opacity: 0.72,
              transform: `translate(${x}px, ${y}px) scale(${scale})`,
            },
            { opacity: 1, transform: "none" },
          ],
          { duration: 560, easing: "cubic-bezier(.22,.75,.25,1)" },
        );
        return;
      }
      const x = previous ? Math.max(-16, Math.min(16, (previous.left - next.left) * 0.12)) : 0;
      const y = previous ? Math.max(-10, Math.min(10, (previous.top - next.top) * 0.12)) : 0;
      const scale = previous ? Math.max(1, Math.min(1.08, previous.width / next.width)) : 1.035;
      image.animate(
        [
          { opacity: 0.3, transform: "translate(" + x + "px," + y + "px) scale(" + scale + ")" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 440, easing: "cubic-bezier(.22,.75,.25,1)" },
      );
    });
    previousFrames.current = nextFrames;
  }, [active?.slug, catalogue.length]);

  function select(next: number) {
    if (next < 0 || next > last || next === index) return;
    setActiveIndex(next);
    const root = section.current;
    if (root && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({
        top:
          window.scrollY +
          root.getBoundingClientRect().top -
          stickyInset.current +
          next * serviceScrollStep,
        behavior: "instant",
      });
    }
  }

  return (
    <>
      <section
        ref={section}
        className="services-showcase"
        aria-labelledby="services-showcase-title"
        style={{ "--service-travel": last * serviceScrollStep + "px" } as CSSProperties}
      >
        <div ref={stage} className="services-showcase-inner">
          <div className="services-showcase-heading">
            <div>
              <p className="eyebrow">Our services</p>
              <Title id="services-showcase-title">Solutions for every space.</Title>
            </div>
            <a href="#after-services">
              Skip gallery <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
          {waiting || unavailable ? (
            <p role="status">{waiting ? "Loading services..." : "Services could not be loaded."}</p>
          ) : active ? (
            <>
              <div
                ref={composition}
                className="services-composition"
                role="region"
                aria-label="Service gallery"
              >
                <div
                  className="service-central-media"
                  data-gallery-image={active.slug}
                  onTouchStart={(event) => {
                    if (!matchMedia(mobileGalleryQuery).matches) return;
                    const touch = event.touches[0];
                    touchStart.current =
                      event.touches.length === 1 && touch
                        ? { x: touch.clientX, y: touch.clientY }
                        : null;
                  }}
                  onTouchCancel={() => (touchStart.current = null)}
                  onTouchEnd={(event) => {
                    const start = touchStart.current;
                    const touch = event.changedTouches[0];
                    touchStart.current = null;
                    if (!start || !touch) return;
                    const x = touch.clientX - start.x;
                    const y = touch.clientY - start.y;
                    if (Math.abs(x) >= 42 && Math.abs(x) > Math.abs(y) * 1.4) {
                      select(index + (x < 0 ? 1 : -1));
                    }
                  }}
                >
                  <ServicePhoto
                    key={active.slug}
                    {...(active.cover ? { photo: active.cover } : {})}
                  />
                </div>
                {offsets.map((offset, slot) => {
                  if (catalogue.length <= slot + 1) return null;
                  // Preview on both sides at the ends while keeping next/previous bounded.
                  const previewIndex = (index + offset + catalogue.length) % catalogue.length;
                  const item = catalogue[previewIndex];
                  if (!item) return null;
                  return (
                    <button
                      type="button"
                      className={"service-preview " + positions[slot]}
                      key={positions[slot]}
                      data-gallery-image={item.slug}
                      aria-label={"Preview " + item.name}
                      onClick={() => select(previewIndex)}
                    >
                      <ServicePhoto
                        key={item.slug}
                        {...(item.cover ? { photo: item.cover } : {})}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="service-active-meta">
                <div className="service-active-copy" key={active.slug}>
                  <p className="service-caption-category">{active.category}</p>
                  <h3>{active.name}</h3>
                  <p>{active.description}</p>
                  <Link
                    className="service-view-link"
                    to="/services/$slug"
                    params={{ slug: active.slug }}
                  >
                    Explore Service <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className="service-gallery-controls">
                  <button
                    type="button"
                    aria-label="Previous service"
                    aria-disabled={index === 0}
                    onClick={() => select(index - 1)}
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <span className="service-gallery-count" aria-live="polite">
                    {index + 1} / {catalogue.length}
                  </span>
                  <progress
                    className="service-gallery-progress"
                    aria-label="Services gallery progress"
                    value={index + 1}
                    max={catalogue.length}
                  />
                  <button
                    type="button"
                    aria-label="Next service"
                    aria-disabled={index === last}
                    onClick={() => select(index + 1)}
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p role="status">No services are currently published.</p>
          )}
        </div>
      </section>
      <div id="after-services" tabIndex={-1} />
    </>
  );
}

export function ShowcaseServiceDetail({ slug }: { slug: string }) {
  const { services, waiting, unavailable } = useLiveServices();
  const service = services.find((item) => item.slug === slug && item.published);
  if (waiting || unavailable || !service) {
    return (
      <PublicLayout>
        <section className="section">
          <h1>{waiting ? "Loading service…" : "Service unavailable"}</h1>
          <Link to="/services">Browse services</Link>
        </section>
      </PublicLayout>
    );
  }
  return (
    <PublicLayout>
      <PageHeader
        title={service.name}
        kicker={service.category}
        description={service.description}
      />
      <section className="section">
        <div className="container-wide">
          <div className="detail-grid">
            <div className="service-detail-photo">
              <ServicePhoto {...(service.cover ? { photo: service.cover } : {})} />
            </div>
            <div>
              <h2>What we offer</h2>
              {service.details !== service.description && <p>{service.details}</p>}
              <ul className="mt-4 list-disc space-y-2 pl-5">
                {service.offerings.map((offering, index) => (
                  <li key={index}>{offering}</li>
                ))}
              </ul>
              <Link
                className="catalogue-button service-quote"
                to="/contact"
                search={{ service: service.name }}
              >
                Request a quote <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          {service.gallery.length > 0 && (
            <div className="service-detail-gallery">
              {service.gallery.map((photo, index) => (
                <div className="service-detail-photo" key={index}>
                  <ServicePhoto photo={photo} />
                </div>
              ))}
            </div>
          )}
          <Link className="text-link mt-6" to="/services">
            Back to services <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
