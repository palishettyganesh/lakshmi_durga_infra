import { useState, type CSSProperties } from "react";
import before from "@/assets/apcpdcl-before.asset.json";
import after from "@/assets/apcpdcl-after.asset.json";
import { ManagedImage } from "./managed-image";
export function BeforeAfter() {
  const [position, setPosition] = useState(50);
  const vars = {
    "--comparison-position": `${position}%`,
    "--comparison-right": `${100 - position}%`,
  } as CSSProperties;
  return (
    <section className="section section-tinted">
      <div className="container-wide">
        <div className="section-heading">
          <div>
            <div className="eyebrow text-primary">From the company profile</div>
            <h2>A transformation, in perspective.</h2>
          </div>
          <span className="text-xs text-muted-foreground">
            APCPDCL · Vijayawada · Elevation work
          </span>
        </div>
        <div className="before-after" style={vars}>
          <ManagedImage
            source={after.url}
            alt="APCPDCL building after elevation work, as shown in the company profile"
          />
          <ManagedImage
            className="before original-photo"
            source={before.url}
            alt="APCPDCL building before elevation work, from the company profile"
          />
          <span className="compare-line" />
          <input
            type="range"
            min="0"
            max="100"
            value={position}
            aria-label="Before and after comparison"
            onChange={(e) => setPosition(Number(e.target.value))}
          />
        </div>
        <div className="comparison-caption">
          <span>BEFORE</span>
          <span>AFTER</span>
        </div>
        <p className="sample-note mt-4">
          Before-and-after images supplied in the Lakshmi Durga Infra Structure company profile.
        </p>
      </div>
    </section>
  );
}
