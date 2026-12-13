import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import {
  catalogue,
  productGroups,
  belongsTo,
  photoUrl,
  type Product,
} from "@/lib/platform/catalogue";
import { company } from "@/lib/platform/data";
import { PublicLayout } from "./layout";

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

export function ProductsPage() {
  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; horizontal: boolean } | null>(null);
  const suppressClick = useRef(false);
  const count = catalogue.length;
  const current = catalogue[active] ?? catalogue[0];
  const move = (direction: number) => setActive((index) => (index + direction + count) % count);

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
        setActive((index) => (index + direction + count) % count);
        moved = true;
      }
    }
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [count]);

  return (
    <PublicLayout>
      <div className="product-catalogue">
        <section aria-labelledby="catalogue-title">
          <div className="catalogue-intro">
            <h1 id="catalogue-title">Materials that shape spaces.</h1>
            <p>Explore architectural materials, interior systems, and exterior finishes.</p>
          </div>
          <nav className="catalogue-categories" aria-label="Product categories">
            {productGroups.map(([label, categories]) => (
              <button
                key={label}
                type="button"
                aria-pressed={belongsTo(current, categories)}
                onClick={() =>
                  setActive(catalogue.findIndex((product) => belongsTo(product, categories)))
                }
              >
                {label}
              </button>
            ))}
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
              {catalogue.map((product, index) => {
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
                    <img src={photoUrl(product)} alt="" draggable={false} />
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
              <h2>{current[1]}</h2>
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
        <CatalogueContact />
      </div>
    </PublicLayout>
  );
}

export function ProductPage({ product }: { product: Product }) {
  const [slug, name, category, , description] = product;
  const related = catalogue.filter((item) => item[0] !== slug);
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
            <img className="catalogue-detail-image" src={photoUrl(product)} alt={name} />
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
                  <img src={photoUrl(item)} alt="" loading="lazy" />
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
