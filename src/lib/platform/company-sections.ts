import { useQuery } from "@tanstack/react-query";
import { apiConfig, httpRequest } from "./api";

const defaults = {
  about: {
    published: true,
    heading: "Built on experience. Focused on better spaces.",
    introduction:
      "Lakshmi Durga Infrastructure provides interior and exterior solutions for corporate offices, software companies, banks and other commercial spaces.",
    journeyHeading: "A legacy of quality and trust.",
    journey:
      "The company profile records an establishment date of 2007. In a separate account, I. Nagaraju’s proprietor profile records that he started his own firm in 2012. Today the company’s portfolio spans architectural glazing, ceilings, partitions, workspace interiors and finishing work.",
    image: "/images/company/journey.jpg",
    milestones: [
      { title: "2007", detail: "Establishment date in the company profile" },
      { title: "2012", detail: "Independent firm noted in the proprietor profile" },
      { title: "Vijayawada", detail: "Based in Andhra Pradesh" },
    ],
  },
  proprietor: {
    published: true,
    name: "I. Nagaraju",
    designation: "Proprietor of Firm",
    biography:
      "I. Nagaraju brings practical experience in coordinating site work, guiding teams and working with clients. His profile highlights leadership, problem-solving and project scheduling.",
    portrait: "/images/company/proprietor.jpg",
    education: "B.Com",
    experience: [{ title: "J.J Aluminium", detail: "2004–2012" }],
  },
  faqs: [
    [
      "What services do you offer?",
      "Our work includes aluminium and glass elevations, partitions, ceilings, modular workstations and interior finishing. The Services gallery lists the individual offerings.",
    ],
    [
      "What materials and brands do you work with?",
      "We work with materials including aluminium, glass, gypsum and PVC. Share your requirements so the team can discuss suitable finishes and available brands.",
    ],
    [
      "How does the project process work?",
      "Start by sharing your space, drawings and requirements. The team can then discuss scope, materials and the next steps for execution.",
    ],
    [
      "How long does a typical project take?",
      "The schedule depends on the size, scope, site readiness and material availability. Share your target dates so the team can review them.",
    ],
    [
      "Do you provide cost estimates or quotations?",
      "Contact the team to discuss an estimate. Dimensions, drawings and preferred finishes help define the scope for a quotation.",
    ],
    [
      "Will you do a site visit before finalizing the project?",
      "Ask the team about arranging a site visit if measurements or site conditions need to be reviewed.",
    ],
    [
      "Can I send my requirements through WhatsApp?",
      "Yes. The form below opens WhatsApp with your details filled in. You can review the message and attach drawings or photos before sending.",
    ],
  ].map(([question, answer]) => ({ question: question!, answer: answer!, published: true })),
  contact: {
    address: "G8, Vambay Colony, Ajith Singh Nagar, Vijayawada – 520015.",
    primaryPhone: "9948597692",
    secondaryPhone: "7386697692",
    email: "lakshmidurgainfrastructure@gmail.com",
    whatsapp: "9948597692",
    hours: "",
    directions:
      "https://www.google.com/maps/search/?api=1&query=G8%20Vambay%20Colony%20Ajith%20Singh%20Nagar%20Vijayawada%20520015",
    image: "/images/company/office.jpg",
    template:
      "Hello Lakshmi Durga Infrastructure, I’d like to discuss a project.\n\nName: {name}\nPhone: {phone}\nEmail: {email}\nInterested in: {service}\nRequirements: {requirements}",
  },
};

export type CompanySectionsData = typeof defaults;
export const companySectionsDefaults = defaults;
export const companySectionsEndpoint = "/api/v1/company-sections";
export const companySectionsKey = ["company-sections"] as const;
export interface CompanySectionsSnapshot {
  revision: number;
  content: CompanySectionsData | null;
}

export function useCompanySections() {
  const { data } = useQuery({
    queryKey: companySectionsKey,
    enabled: Boolean(apiConfig.baseUrl),
    queryFn: ({ signal }) =>
      httpRequest<CompanySectionsSnapshot>(companySectionsEndpoint, { signal }),
  });
  return data?.content ?? defaults;
}
