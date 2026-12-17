export const catalogue = [
  [
    "grass",
    "Artificial Grass & Grass Walls",
    "Greenery",
    34,
    "Add a green finish to feature walls, balconies and outdoor spaces with artificial grass.",
  ],
  [
    "vertical-garden",
    "Vertical Gardens & Artificial Lawns",
    "Greenery",
    42,
    "Explore vertical greenery for compact spaces and artificial lawn finishes for larger surfaces.",
  ],
  [
    "3d-wallpaper",
    "3D Wallpapers",
    "Wall finishes",
    45,
    "Give an accent wall visual depth with a relief-inspired wallpaper design.",
  ],
  [
    "custom-wallpaper",
    "Customized Wallpapers",
    "Wall finishes",
    83,
    "Plan a feature wall around the colours, patterns and dimensions of your room.",
  ],
  [
    "wallpaper-rolls",
    "Wallpaper Rolls",
    "Wall finishes",
    "wallpaper-rolls",
    "Browse roll wallpapers, including imported designs, for accent walls and coordinated interiors.",
  ],
  [
    "wooden-flooring",
    "Wooden Flooring",
    "Flooring",
    50,
    "Bring a warm timber finish to living rooms, bedrooms and other interior spaces.",
  ],
  [
    "vinyl-flooring",
    "Vinyl Flooring",
    "Flooring",
    52,
    "Explore PVC vinyl floor finishes with wood-inspired patterns.",
  ],
  [
    "roller-blinds",
    "Customized Roller Blinds",
    "Window treatments",
    58,
    "Choose a roller blind sized to your window with a finish suited to the room.",
  ],
  [
    "roman-blinds",
    "Roman Blinds",
    "Window treatments",
    56,
    "Dress a window with fabric that folds into soft horizontal sections when raised.",
  ],
  [
    "zebra-blinds",
    "Zebra Blinds",
    "Window treatments",
    62,
    "Adjust alternating sheer and opaque bands to balance daylight and privacy.",
  ],
  [
    "curtains",
    "Curtains",
    "Window treatments",
    64,
    "Coordinate curtain fabrics with your window dimensions and interior finishes.",
  ],
  [
    "rafters-ceilings",
    "Rafters & PVC Ceilings",
    "Ceilings",
    68,
    "Define overhead surfaces with linear rafters or a coordinated PVC ceiling finish.",
  ],
  [
    "profile-doors",
    "Profile Doors",
    "Doors",
    90,
    "Explore framed door profiles for interior openings and cabinetry.",
  ],
  [
    "modular-kitchens",
    "Modular Kitchens & Cupboards",
    "Cabinetry",
    81,
    "Plan coordinated kitchen units and cupboards around your storage and layout needs.",
  ],
] as const;

export const productGroups = [
  ["Walls & Ceilings", ["Wall finishes", "Ceilings"]],
  ["Windows, Doors & Storage", ["Window treatments", "Doors", "Cabinetry"]],
  ["Interior Flooring", ["Flooring"]],
  ["Greenery & Exterior Finishes", ["Greenery"]],
] as const satisfies ReadonlyArray<readonly [string, readonly string[]]>;

type SeedProduct = (typeof catalogue)[number];
export type Product = readonly [SeedProduct[0], string, SeedProduct[2], number | string, string];
export const photoUrl = (product: Product) => {
  const image = String(product[3]);
  return image.startsWith("/") || image.startsWith("https://")
    ? image
    : "/images/products/" + image + ".jpg";
};
export const belongsTo = (product: Product, categories: readonly string[]) =>
  categories.includes(product[2]);

export const galleryProducts = productGroups.flatMap(([, categories]) =>
  catalogue.filter((product) => belongsTo(product, categories)),
);
