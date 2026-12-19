import { Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ManagedImage } from "@/components/site/managed-image";

const clients: readonly {
  slug: string;
  width: number;
  height: number;
  name: string;
  description?: string;
}[] = [
  {
    slug: "apcpdcl",
    width: 764,
    height: 464,
    name: "APCPDCL",
    description: "Vijayawada · After elevation work",
  },
  {
    slug: "apcpdcl-entrance",
    width: 768,
    height: 510,
    name: "APCPDCL",
    description: "Vijayawada · Entrance elevation",
  },
  {
    slug: "apcpdcl-before",
    width: 768,
    height: 507,
    name: "APCPDCL",
    description: "Vijayawada · Before elevation work",
  },
  {
    slug: "vinayaka-corporations",
    width: 362,
    height: 410,
    name: "Vinayaka Corporations",
    description: "Suzuki Showroom · Vijayawada",
  },
  {
    slug: "chandana-grand",
    width: 485,
    height: 367,
    name: "Chandana Grand",
    description: "Vijayawada",
  },
  {
    slug: "tool-five",
    width: 443,
    height: 322,
    name: "Tool Five",
    description: "Storefront project",
  },
  {
    slug: "dgu-glass-elevation",
    width: 574,
    height: 372,
    name: "DGU Glass Elevation",
    description: "IT & Commercial Building · Hyderabad",
  },
  {
    slug: "suzuki-showrooms",
    width: 534,
    height: 374,
    name: "Suzuki Showrooms",
    description: "Showroom project",
  },
  {
    slug: "software-office",
    width: 529,
    height: 302,
    name: "Software Office",
    description: "Vijayawada",
  },
  { slug: "inventiz", width: 510, height: 286, name: "Inventiz", description: "Software Office" },
  {
    slug: "sravani-hospital",
    width: 458,
    height: 326,
    name: "Sravani Hospital",
    description: "Khammam",
  },
  {
    slug: "anvita-honda",
    width: 518,
    height: 292,
    name: "Anvita Honda",
    description: "Vijayawada",
  },
  { slug: "crux-bio-tech", width: 475, height: 291, name: "Crux Bio-Tech" },
  { slug: "capital-cooperative-banks", width: 496, height: 281, name: "Capital Cooperative Banks" },
  { slug: "nakshatra-convention-hall", width: 489, height: 295, name: "Nakshatra Convention Hall" },
];

type ClientPhoto = (typeof clients)[number];
const namedClients = new Set([
  "apcpdcl",
  "vinayaka-corporations",
  "chandana-grand",
  "inventiz",
  "sravani-hospital",
  "anvita-honda",
  "crux-bio-tech",
  "capital-cooperative-banks",
  "nakshatra-convention-hall",
]);
const trustedClients = clients.filter((client) => namedClients.has(client.slug));
const hiddenProjectPhotos = new Set(["apcpdcl-entrance", "apcpdcl-before", "vinayaka-corporations"]);
const projectPhotos = clients.filter((client) => !hiddenProjectPhotos.has(client.slug));

export function ClientTrustMarquee() {
  function renderNames() {
    return trustedClients.map(({ slug, name }) => <li key={slug}>{name}</li>);
  }

  return (
    <section className="client-marquee" aria-labelledby="client-marquee-title">
      <h2 id="client-marquee-title">Trusted by our clients</h2>
      <div className="client-marquee-viewport" role="group" aria-label="Client names" tabIndex={0}>
        <div
          className="client-marquee-track"
          style={{ "--client-count": trustedClients.length } as CSSProperties}
        >
          <ul>{renderNames()}</ul>
          <ul aria-hidden="true">{renderNames()}</ul>
        </div>
      </div>
    </section>
  );
}

export function ClientsShowcase() {
  const [selected, setSelected] = useState<ClientPhoto>();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!selected || !panel || panel.open) return;
    const from = opener.current?.getBoundingClientRect();
    panel.showModal();
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = panel.getBoundingClientRect();
    panel.animate(
      [
        {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
        },
        { transform: "none" },
      ],
      { duration: 360, easing: "cubic-bezier(.22,.75,.25,1)" },
    );
  }, [selected]);

  return (
    <section className="clients-gallery" aria-labelledby="clients-title">
      <header className="clients-gallery-heading">
        <div>
          <p className="clients-gallery-kicker">Our Projects</p>
          <h2 id="clients-title">Project Gallery</h2>
        </div>
        <Link className="clients-gallery-link" to="/projects">
          <span>View all projects</span> <ArrowRight size={22} aria-hidden="true" />
        </Link>
      </header>
      <div className="clients-gallery-grid">
        {projectPhotos.map((client) => (
          <button
            className="clients-gallery-tile"
            key={client.slug}
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => {
              opener.current = event.currentTarget;
              setSelected(client);
            }}
          >
            <span className="clients-gallery-image" data-project={client.slug}>
              <ManagedImage
                source={"/images/clients/" + client.slug + ".jpg"}
                alt=""
                width={client.width}
                height={client.height}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="clients-gallery-caption">
              <strong>{client.name}</strong>
              {client.description && <em>{client.description}</em>}
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialog}
        className="clients-gallery-dialog"
        style={
          selected
            ? {
                width: `min(92vw, ${selected.width}px, ${(78 * selected.width) / selected.height}svh)`,
              }
            : undefined
        }
        aria-labelledby="client-project-title"
        onClose={() => {
          setSelected(undefined);
          opener.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {selected && (
          <div className="clients-gallery-expanded">
            <ManagedImage
              source={"/images/clients/" + selected.slug + ".jpg"}
              alt=""
              width={selected.width}
              height={selected.height}
            />
            <button
              type="button"
              aria-label="Close project photo"
              onClick={() => dialog.current?.close()}
            >
              <X size={22} aria-hidden="true" />
            </button>
            <div className="clients-gallery-caption">
              <h3 id="client-project-title">{selected.name}</h3>
              {selected.description && <p>{selected.description}</p>}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
