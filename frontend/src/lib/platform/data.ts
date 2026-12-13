import living from "@/assets/living-room.asset.json";
import kitchen from "@/assets/kitchen.asset.json";
import bedroom from "@/assets/bedroom.asset.json";
import wallpaper from "@/assets/wallpaper.asset.json";
import flooring from "@/assets/flooring.asset.json";
import blinds from "@/assets/blinds.asset.json";
import ceiling from "@/assets/ceiling.asset.json";
import doors from "@/assets/doors.asset.json";
import catalogueKitchen from "@/assets/catalogue-kitchen.asset.json";
import cupboards from "@/assets/cupboards.asset.json";
import lawn from "@/assets/lawn.asset.json";
export const images = { living: living.url, kitchen: kitchen.url, bedroom: bedroom.url };
export const company = {
  name: "Lakshmi Durga Interiors",
  location: "Governorpet, Vijayawada, Andhra Pradesh",
  profileAddress: "G8, VAMBAY Colony, Ajith Singh Nagar, Vijayawada – 520015",
  phone: "9948597692",
  alternatePhone: "7386697692",
  email: "lakshmidurgainfrastructure@gmail.com",
  whatsapp: "9948597692",
  hours: "",
};
export const services = [
  ["Artificial Grass Walls", "Greenery", "A touch of green, beautifully placed.", "living"],
  ["Vertical Gardens", "Greenery", "Living-inspired textures for refreshing spaces.", "living"],
  ["3D Wallpapers", "Walls", "Depth, dimension and a distinctive character.", "bedroom"],
  ["Customised Wallpapers", "Walls", "Walls that reflect your individual style.", "bedroom"],
  ["Wooden Flooring", "Flooring", "Natural warmth beneath every step.", "living"],
  ["Vinyl Flooring", "Flooring", "Versatile finishes for everyday living.", "kitchen"],
  ["Window Blinds", "Finishes", "A considered balance of light and privacy.", "bedroom"],
  ["PVC Ceilings", "Finishes", "A clean finishing touch, overhead.", "living"],
  ["Profile Doors", "Finishes", "Refined lines for connected spaces.", "bedroom"],
  ["Modular Kitchens", "Interiors", "Thoughtful kitchens, made for daily life.", "kitchen"],
  ["Cupboards", "Interiors", "Storage that feels at home in your space.", "bedroom"],
  ["Interior Decoration", "Interiors", "The details that bring a room together.", "living"],
].map(([name, category, description, image], index) => ({
  name: name ?? "",
  category: category ?? "",
  description: description ?? "",
  image:
    [
      lawn.url,
      lawn.url,
      wallpaper.url,
      wallpaper.url,
      flooring.url,
      flooring.url,
      blinds.url,
      ceiling.url,
      doors.url,
      catalogueKitchen.url,
      cupboards.url,
      images.living,
    ][index] ?? images[(image ?? "living") as keyof typeof images],
  slug: (name ?? "").toLowerCase().replaceAll(" ", "-"),
}));
export const projects = [
  {
    slug: "the-natural-living-room",
    name: "The natural living room",
    category: "Living Room",
    image: images.living,
    description: "A concept in natural oak, soft textures and sunlit spaces.",
  },
  {
    slug: "a-kitchen-in-balance",
    name: "A kitchen in balance",
    category: "Kitchen",
    image: images.kitchen,
    description: "Clean lines and thoughtful storage in a warm, contemporary kitchen.",
  },
  {
    slug: "the-quiet-retreat",
    name: "The quiet retreat",
    category: "Bedroom",
    image: images.bedroom,
    description: "An intimate bedroom concept with a calm material palette.",
  },
];
export const processSteps = [
  "Initial Enquiry",
  "Consultation",
  "Site Visit",
  "Measurements & Requirements",
  "Design Concept",
  "3D Visualisation",
  "Customer Review",
  "Design Revisions",
  "Final Design Approval",
  "Quotation & Cost Estimation",
  "Project Execution",
  "Final Handover",
];
export const adminModules = [
  "dashboard",
  "enquiries",
  "leads",
  "customers",
  "projects",
  "services",
  "designs",
  "quotations",
  "appointments",
  "gallery",
  "testimonials",
  "cms",
  "employees",
  "integrations",
  "reports",
  "settings",
  "audit-logs",
] as const;
export type AdminModule = (typeof adminModules)[number];
export const titleCase = (s: string) =>
  s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
export const evaluationCategories = [
  "Requirement matching",
  "Measurement verification",
  "Space utilisation",
  "Material suitability",
  "Colour coordination",
  "Lighting concept",
  "Furniture placement",
  "Ceiling and flooring coordination",
  "Budget alignment",
  "Design feasibility",
];
