import { Link } from "@tanstack/react-router";
import { ManagedImage } from "./managed-image";
import { ArrowUpRight } from "lucide-react";
import { projects, services } from "@/lib/platform/data";
export function ServiceCard({ service }: { service: (typeof services)[number] }) {
  return (
    <article className="image-card">
      <Link to="/services/$slug" params={{ slug: service.slug }}>
        <div className="image-wrap">
          <ManagedImage source={service.image} alt={service.name} loading="lazy" />
        </div>
        <div className="card-meta mt-4">
          <span>{service.category.toUpperCase()}</span>
          <ArrowUpRight size={16} />
        </div>
        <h3>{service.name}</h3>
        <p>{service.description}</p>
      </Link>
    </article>
  );
}
export function ProjectCard({ project }: { project: (typeof projects)[number] }) {
  return (
    <article className="image-card">
      <Link to="/projects/$slug" params={{ slug: project.slug }}>
        <div className="image-wrap">
          <ManagedImage source={project.image} alt={project.name} loading="lazy" />
        </div>
        <div className="card-meta mt-4">
          <span>{project.category.toUpperCase()} · DESIGN CONCEPT</span>
          <ArrowUpRight size={16} />
        </div>
        <h3>{project.name}</h3>
      </Link>
    </article>
  );
}
