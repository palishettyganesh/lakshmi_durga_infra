import { Link } from "@tanstack/react-router";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { productGroups, belongsTo, photoUrl, type Product } from "@/lib/platform/catalogue";
import { company } from "@/lib/platform/data";
import { useLiveCatalogue } from "@/lib/platform/live-catalogue";
import { PublicLayout } from "./layout";
import { ServicesShowcase } from "./services-showcase";
import { ManagedImage, useManagedImageUrl } from "./managed-image";

const categoryIconPositions = ["7%", "35%", "63%", "92%"];

function CatalogueContact() {
  return (
    <section className="catalogue-contact">
      <div>
        <h2>Need help choosing the right solution?</h2>
        <p>Tell us about your project and the finishes you are considering.</p>
      </div>
      <Link className="catalogue-button" to="/contact">
        Contact us <ArrowRight size={16} />
      </Link>
    </section>
  );
}

export function ProductsGallery({ embedded = false }: { embedded?: boolean }) {
  const { products, waiting, unavailable } = useLiveCatalogue();
  if (waiting || !products.length)
    return (
      <section id="products" className="product-catalogue catalogue-intro">
        <p role="status">
          {unavailable
            ? "The catalogue could not be loaded."
            : waiting
              ? "Loading products..."
              : "No products are currently published."}
        </p>
      </section>
    );
  return <Gallery embedded={embedded} products={products} />;
}

function Gallery({ embedded, products }: { embedded: boolean; products: Product[] }) {
  const Title = embedded ? "h2" : "h1";
  const ProductName = embedded ? "h3" : "h2";
  const [selected, select] = useState<Product[0]>();
  const active = Math.max(
    0,
    products.findIndex((product) => product[0] === selected),
  );
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const suppressClick = useRef(false);
  const count = products.length;
  const current = products[active] ?? products[0]!;
  const categoryArt = useManagedImageUrl("/images/product-category-icons.png");
  const latestProducts = useRef(products);
  useEffect(() => {
    latestProducts.current = products;
  }, [products]);
  const setActive = (index: number) => select(products[index]?.[0]);
  const move = (direction: number) => setActive((active + direction + count) % count);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let last = -Infinity;
    let total = 0;
    let moved = false;
    function onWheel(event: WheelEvent) {
      const horizontal = event.deltaX || (event.shiftKey ? event.deltaY : 0);
      if (
        event.ctrlKey ||
        !horizontal ||
        (!event.shiftKey && Math.abs(horizontal) <= Math.abs(event.deltaY) * 1.25)
      )
        return;
      event.preventDefault();
      if (event.timeStamp - last > 140) {
        total = 0;
        moved = false;
      }
      last = event.timeStamp;
      if (moved) return;
      total += horizontal * (event.deltaMode === 0 ? 1 : 16);
      if (Math.abs(total) >= 65) {
        const direction = Math.sign(total);
        select((slug) => {
          const list = latestProducts.current;
          const index = Math.max(
            0,
            list.findIndex((item) => item[0] === slug),
          );
          return list[(index + direction + list.length) % list.length]?.[0];
        });
        moved = true;
      }
    }
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [count]);

  return (
    <div className="product-catalogue" style={{ "--category-art": `url("${categoryArt}")` } as CSSProperties}>
      <section id="products" aria-labelledby="catalogue-title">
        <div className="catalogue-intro">
          <Title id="catalogue-title">Materials that shape spaces.</Title>
          <p>Explore architectural materials, interior systems, and exterior finishes.</p>
        </div>
        <nav className="catalogue-categories" aria-label="Product categories">
          {productGroups.map(([label, categories], index) => {
            const first = products.findIndex((product) => belongsTo(product, categories));
            if (first < 0) return null;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={belongsTo(current, categories)}
                onClick={() => setActive(first)}
                aria-label={label}
                title={label}
              >
                <span
                  className="catalogue-category-icon"
                  style={
                    {
                      "--category-art-position": categoryIconPositions[index] + " 71%",
                    } as CSSProperties
                  }
                  aria-hidden="true"
                />
                <span className="catalogue-category-label" aria-hidden="true">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
        <div className="catalogue-frame">
          <div
            className="catalogue-stage"
            ref={stage}
            role="region"
            tabIndex={0}
            aria-label="Product gallery. Use the left and right arrow keys to browse."
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              move(event.key === "ArrowRight" ? 1 : -1);
              event.currentTarget.focus();
            }}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              suppressClick.current = false;
              drag.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                horizontal: false,
              };
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (!start || start.id !== event.pointerId || start.horizontal) return;
              const x = Math.abs(event.clientX - start.x);
              const y = Math.abs(event.clientY - start.y);
              if (x > 12 && x > y * 1.25) {
                start.horizontal = true;
                event.currentTarget.setPointerCapture(event.pointerId);
              } else if (y > 10 && y > x) drag.current = null;
            }}
            onPointerUp={(event) => {
              const start = drag.current;
              if (!start || start.id !== event.pointerId) return;
              drag.current = null;
              if (!start.horizontal) return;
              suppressClick.current = true;
              const distance = event.clientX - start.x;
              if (Math.abs(distance) > 33) move(distance < 0 ? 1 : -1);
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onClickCapture={(event) => {
              if (suppressClick.current && event.detail) {
                event.preventDefault();
                event.stopPropagation();
              }
              suppressClick.current = false;
            }}
          >
            {products.map((product, index) => {
              const relative = index - active;
              const offset = relative - Math.round(relative / count) * count;
              const distance = Math.abs(offset);
              const style = {
                "--offset": offset,
                "--angle": -offset * 13 + "deg",
                "--scale": distance === 0 ? 1.3 : 1,
                opacity: distance > 2 ? 0 : distance === 0 ? 1 : distance === 1 ? 0.73 : 0.45,
                zIndex: 5 - Math.min(distance, 5),
              } as CSSProperties;
              return (
                <Link
                  to="/products/$slug"
                  params={{ slug: product[0] }}
                  key={product[0]}
                  className={"catalogue-card" + (distance > 1 ? " far" : "")}
                  style={style}
                  aria-current={index === active ? "true" : undefined}
                  aria-label={(index === active ? "View " : "Center ") + product[1]}
                  tabIndex={index === active ? 0 : -1}
                  inert={distance > 2}
                  onClick={(event) => {
                    if (
                      index === active ||
                      event.ctrlKey ||
                      event.metaKey ||
                      event.altKey ||
                      event.shiftKey
                    )
                      return;
                    event.preventDefault();
                    setActive(index);
                  }}
                >
                  <ManagedImage source={photoUrl(product)} alt="" draggable={false} />
                </Link>
              );
            })}
          </div>
          <button
            type="button"
            className="catalogue-arrow previous"
            aria-label="Previous product"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            className="catalogue-arrow next"
            aria-label="Next product"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="catalogue-caption" aria-live="polite" aria-atomic="true">
          <div key={current[0]} className="catalogue-text-reveal">
            <p>{current[2]}</p>
            <ProductName>{current[1]}</ProductName>
            <p>{current[4]}</p>
          </div>
          <Link to="/products/$slug" params={{ slug: current[0] }}>
            View product <ChevronRight size={16} />
          </Link>
        </div>
        <progress
          className="catalogue-progress"
          aria-label="Position in the collection"
          value={active + 1}
          max={count}
        />
      </section>
    </div>
  );
}

export function ProductsAndServices({
  embedded = false,
  afterServices,
}: {
  embedded?: boolean;
  afterServices?: ReactNode;
}) {
  const flow = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = flow.current;
    const services = element?.querySelector(".services-showcase");
    if (!element || !services) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const projects = element.querySelector(".client-exhibition");
    let frame = 0;
    let previous = -1;
    let previousExit = -1;

    const progressAt = (section: Element) => {
      const boundary = section.getBoundingClientRect().top + window.scrollY;
      const start = Math.max(0, boundary - innerHeight * 0.96);
      const end = Math.max(start + 1, boundary - innerHeight * 0.32);
      const raw = Math.max(0, Math.min(1, (window.scrollY - start) / (end - start)));
      return Math.round(raw * raw * (3 - 2 * raw) * 1000) / 10;
    };
    const update = () => {
      frame = 0;
      if (motion.matches) return;
      const exit = projects ? progressAt(projects) : 0;
      const progress = exit > 0 ? 100 - exit : progressAt(services);
      if (progress === previous && exit === previousExit) return;
      previous = progress;
      previousExit = exit;
      element.style.setProperty("--flow-progress", progress + "%");
      element.style.setProperty("--flow-project-light", Math.max(0, (exit - 55) / 45) * 100 + "%");
      element.dataset["flowTone"] = progress >= 51 ? "dark" : "light";
    };
    const schedule = () => {
      if (!frame && !motion.matches) frame = requestAnimationFrame(update);
    };
    const sync = () => {
      previous = -1;
      previousExit = -1;
      if (frame) cancelAnimationFrame(frame);
      update();
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="catalogue-services-flow" ref={flow}>
      <ProductsGallery embedded={embedded} />
      <ServicesShowcase />
      {afterServices}
    </div>
  );
}

export function ProductsPage() {
  return (
    <PublicLayout>
      <ProductsAndServices />
      <div className="product-catalogue">
        <CatalogueContact />
      </div>
    </PublicLayout>
  );
}

export function ProductPage({ product: initial }: { product: Product }) {
  const { products, waiting, unavailable } = useLiveCatalogue();
  const product = products.find((item) => item[0] === initial[0]);
  if (!product)
    return (
      <PublicLayout>
        <section className="section">
          <h1>
            {unavailable
              ? "The catalogue could not be loaded."
              : waiting
                ? "Loading product..."
                : "Product unavailable"}
          </h1>
          <Link to="/products">Browse products</Link>
        </section>
      </PublicLayout>
    );
  const [slug, name, category, , description] = product;
  const related = products.filter((item) => item[0] !== slug);
  const group = productGroups.find(([, categories]) => belongsTo(product, categories));
  const ordered = group
    ? [
        ...related.filter((item) => belongsTo(item, group[1])),
        ...related.filter((item) => !belongsTo(item, group[1])),
      ]
    : related;
  const whatsapp =
    "https://wa.me/91" +
    company.whatsapp +
    "?text=" +
    encodeURIComponent("Hello, I would like to enquire about " + name + ".");
  return (
    <PublicLayout>
      <div className="product-catalogue">
        <article className="catalogue-detail">
          <nav aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <Link to="/products">Products</Link> / {category}
          </nav>
          <div className="catalogue-detail-grid">
            <ManagedImage className="catalogue-detail-image" source={photoUrl(product)} alt={name} />
            <div>
              <p className="catalogue-tag">{category}</p>
              <h1>{name}</h1>
              <p>{description}</p>
              <details>
                <summary>Finishes and specifications</summary>
                <p>
                  Ask us about available finishes, dimensions, and installation options for your
                  project.
                </p>
              </details>
              <div className="catalogue-actions">
                <a className="catalogue-button" href={whatsapp} target="_blank" rel="noopener">
                  Enquire about this product <ArrowRight size={16} />
                </a>
                <Link to="/contact">Contact the studio</Link>
              </div>
            </div>
          </div>
          <section aria-labelledby="related-heading">
            <h2 id="related-heading">Related products</h2>
            <div className="catalogue-related">
              {ordered.slice(0, 4).map((item) => (
                <Link key={item[0]} to="/products/$slug" params={{ slug: item[0] }}>
                  <ManagedImage source={photoUrl(item)} alt="" loading="lazy" />
                  <span>{item[1]}</span>
                </Link>
              ))}
            </div>
          </section>
        </article>
        <CatalogueContact />
      </div>
    </PublicLayout>
  );
}
