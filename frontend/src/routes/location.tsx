import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/site/layout";
import { companySectionsDefaults, useCompanySections } from "@/lib/platform/company-sections";
import { locationPage } from "@/lib/platform/data";
import { pageHead } from "@/lib/platform/metadata";
import { ManagedImage } from "@/components/site/managed-image";

export const Route = createFileRoute("/location")({
  head: () =>
    pageHead("Location", "Find Lakshmi Durga Interiors in Vijayawada and contact the team."),
  component: Page,
});

function Page() {
  const { contact } = useCompanySections();
  const [photoUnavailable, setPhotoUnavailable] = useState(false);
  const isConceptImage = contact.image === companySectionsDefaults.contact.image;

  return (
    <PublicLayout>
      <section className="section">
        <div className="container-wide">
          <div className="grid items-end gap-8 md:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] md:gap-16">
            <div>
              <div className="eyebrow text-primary">{locationPage.kicker}</div>
              <h1 className="mt-4 text-4xl leading-tight sm:text-5xl">{locationPage.title}</h1>
            </div>
            <div className="max-w-3xl">
              <p className="intro-copy">{locationPage.introduction}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="container-wide" aria-label="Location map">
        <div className="min-h-[280px] overflow-hidden border border-border bg-secondary md:min-h-[340px]">
          {locationPage.mapEmbedUrl ? (
            <iframe
              className="h-[280px] w-full border-0 md:h-[340px]"
              src={locationPage.mapEmbedUrl}
              title={`Map of ${locationPage.areaLabel}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div
              className="grid min-h-[280px] place-items-center px-6 py-12 text-center md:min-h-[340px]"
              role="status"
            >
              <div className="max-w-md">
                <MapPin className="mx-auto text-primary" size={38} aria-hidden="true" />
                <h2 className="mt-4 text-xl font-semibold">{locationPage.mapFallbackTitle}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{locationPage.areaLabel}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {locationPage.mapFallbackDescription}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
      <section className="section">
        <div className="container-wide grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4 xl:gap-7">
          <figure className="min-w-0">
            {contact.image && !photoUnavailable ? (
              <ManagedImage
                className="aspect-[4/3] border border-border object-cover"
                source={contact.image}
                alt={isConceptImage ? locationPage.imageAlt : "Lakshmi Durga Interiors location"}
                loading="lazy"
                decoding="async"
                onError={() => setPhotoUnavailable(true)}
              />
            ) : (
              <div className="grid aspect-[4/3] place-items-center border border-border bg-secondary px-5 text-center text-sm text-muted-foreground">
                {locationPage.imageFallback}
              </div>
            )}
            {isConceptImage && !photoUnavailable && (
              <figcaption className="mt-2 text-xs leading-5 text-muted-foreground">
                {locationPage.imageCaption}
              </figcaption>
            )}
          </figure>

          <div className="min-w-0 border-t border-border pt-5">
            <MapPin className="mb-4 text-primary" size={18} aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Address</h2>
            <address className="mt-3 not-italic text-sm leading-6">{contact.address}</address>
            <p className="mt-1 text-sm leading-6">{locationPage.stateLabel}</p>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              {locationPage.addressNote}
            </p>
          </div>

          <div className="min-w-0 border-t border-border pt-5">
            <Phone className="mb-4 text-primary" size={18} aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">
              Contact information
            </h2>
            <div className="mt-3 flex flex-col items-start gap-3 text-sm">
              <a className="text-link" href={`tel:${contact.primaryPhone}`}>
                +91 {contact.primaryPhone}
              </a>
              {contact.secondaryPhone && (
                <a className="text-link" href={`tel:${contact.secondaryPhone}`}>
                  +91 {contact.secondaryPhone}
                </a>
              )}
              <a className="text-link break-all" href={`mailto:${contact.email}`}>
                <Mail size={14} aria-hidden="true" />
                {contact.email}
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-col items-start justify-center border-t border-border pt-5 xl:items-end">
            {locationPage.directionsUrl ? (
              <Button asChild variant="hero">
                <a
                  href={locationPage.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get directions in Google Maps (confirm the address before travelling)"
                >
                  Get Directions <ArrowUpRight />
                </a>
              </Button>
            ) : (
              <Button variant="hero" disabled>
                Get Directions <ArrowUpRight />
              </Button>
            )}
            <p className="mt-3 max-w-xs text-xs leading-5 text-muted-foreground xl:text-right">
              Confirm the address with the team before travelling.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
