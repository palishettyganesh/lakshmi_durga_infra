export const serviceCategories = [
  "Glass & Aluminium Works",
  "Ceiling Works",
  "Structural & Fabrication Works",
  "Interior & Workspace Solutions",
  "Electrical & Finishing Works",
] as const;
export type ServiceCategory = (typeof serviceCategories)[number];
export interface ServiceImage {
  path: string;
  alt: string;
  crop?: string;
}
export interface ShowcaseService {
  slug: string;
  name: string;
  category: ServiceCategory;
  description: string;
  details: string;
  offerings: string[];
  cover?: ServiceImage;
  gallery: ServiceImage[];
  published: boolean;
}

const photo = (file: string, alt: string, crop?: string): ServiceImage => ({
  path: "/images/services/" + file + ".jpg",
  alt,
  ...(crop ? { crop } : {}),
});
const [glass, ceilings, structure, interiors, electrical] = serviceCategories;
function service(
  slug: string,
  name: string,
  category: ServiceCategory,
  description: string,
  offerings: string[],
  cover?: ServiceImage,
  gallery: ServiceImage[] = [],
): ShowcaseService {
  return {
    slug,
    name,
    category,
    description,
    details: description,
    offerings,
    ...(cover ? { cover } : {}),
    gallery,
    published: true,
  };
}

export const serviceShowcase = [
  service(
    "acp-cladding",
    "ACP Cladding Elevations",
    glass,
    "Aluminium composite panel cladding for building elevations.",
    ["ACP cladding elevations"],
    photo("acp-cladding", "ACP-clad showroom elevation"),
  ),
  service(
    "glass-elevation",
    "Glass Elevation Systems",
    glass,
    "Aluminium and DGU glazing for building elevations.",
    ["Aluminium glass elevations", "DGU glass elevations"],
    photo("glass-elevation", "Concept illustration of a blue-grey glazed commercial facade"),
    [photo("dgu-elevation", "DGU glazed building elevation")],
  ),
  service(
    "toughened-glass",
    "Toughened Glass & Partitions",
    glass,
    "Toughened glass and aluminium partitions for interior spaces.",
    ["12 mm toughened glass works", "Aluminium glass partitions"],
    photo("toughened-glass", "Toughened glass office partitions"),
    [photo("aluminium-partitions", "Aluminium-framed glass partitions")],
  ),
  service(
    "glass-railings",
    "Glass Railings",
    glass,
    "Glass railings with stainless-steel and aluminium profiles.",
    ["Stainless-steel and aluminium-profile glass railings"],
    photo("glass-railings", "Glass staircase railings"),
  ),
  service(
    "aluminium-windows",
    "Aluminium Glass Windows",
    glass,
    "Aluminium-framed glazed windows.",
    ["Aluminium glass windows"],
    photo("aluminium-windows", "Aluminium glass window frames"),
  ),
  service(
    "shower-partitions",
    "Glass Shower Partitions",
    glass,
    "Glazed partitions for shower areas.",
    ["Glass shower partitions"],
    photo("shower-partitions", "Glass shower enclosure"),
  ),
  service(
    "armstrong-ceilings",
    "Armstrong Ceilings",
    ceilings,
    "Armstrong ceiling work for interior spaces.",
    ["Armstrong ceiling works"],
    photo("armstrong-ceilings", "Suspended Armstrong ceiling"),
  ),
  service(
    "gypsum-ceilings",
    "Gypsum Ceilings",
    ceilings,
    "Gypsum ceiling finishes for interiors.",
    ["Gypsum ceiling works"],
    photo("gypsum-ceilings", "Recessed gypsum ceiling design"),
  ),
  service(
    "pvc-vox-ceilings",
    "PVC & VOX Ceilings",
    ceilings,
    "PVC and VOX ceiling finishes.",
    ["PVC and VOX ceilings"],
    photo("pvc-vox-ceilings", "Wood-tone PVC and VOX ceiling with recessed lights"),
  ),
  service(
    "portico-ceilings",
    "Portico Ceilings",
    ceilings,
    "Ceiling work for porticos.",
    ["Portico ceiling works"],
    photo("portico-ceilings", "Timber-look portico ceiling above a villa entrance"),
  ),
  service(
    "structural-fabrication",
    "Structural Fabrication",
    structure,
    "Structure and fabrication works.",
    ["Structure and fabrication works"],
    photo("structural-fabrication", "Indian site engineers inspecting a fabricated steel frame"),
  ),
  service(
    "prefabricated-drywalls",
    "Prefabricated Drywalls & Partitions",
    structure,
    "Prefabricated drywall and partition work.",
    ["Prefabricated drywalls and partitions"],
    photo("prefabricated-drywalls", "Gypsum drywall and exposed partition framing in an office"),
  ),
  service(
    "canopy-works",
    "Canopy Works",
    structure,
    "Canopy work for building projects.",
    ["Canopy works"],
    photo("canopy-works", "Steel and glass canopy over a commercial entrance"),
  ),
  service(
    "cupboards-profile-doors",
    "Cupboards & Profile Doors",
    interiors,
    "Cupboards and aluminium profile doors for interiors.",
    ["Aluminium cupboards and profile doors", "Cupboards"],
    photo("cupboards-doors", "Full-height cupboards with aluminium profiles"),
  ),
  service(
    "modular-workstations",
    "Modular Workstations & Office Cabins",
    interiors,
    "Modular workstations and cabins for offices.",
    ["Modular workstations", "Office cabins"],
    photo(
      "modular-workstations",
      "Modular grey workstations with sea-green dividers and drawer pedestals",
    ),
  ),
  service(
    "electrical-lan",
    "Electrical & LAN Works",
    electrical,
    "Electrical work and local network cabling.",
    ["Electrical works", "LAN work projects"],
    photo("electrical-lan", "Indian technician connecting network cables in a communications rack"),
  ),
  service(
    "painting-works",
    "Painting Works",
    electrical,
    "Painting work for building interiors.",
    ["Painting works"],
    photo("painting-works", "Freshly painted ivory walls in an empty, sunlit room"),
  ),
];
export const defaultFeaturedService = "glass-elevation";
export const defaultSupportingServices = [
  "acp-cladding",
  "gypsum-ceilings",
  "structural-fabrication",
  "modular-workstations",
];
