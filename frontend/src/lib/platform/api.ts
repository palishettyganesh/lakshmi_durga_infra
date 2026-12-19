export interface BusinessRecord {
  id: string;
  name: string;
  service: string;
  status: string;
  date: string;
  assignee: string;
  notes: string;
}
export interface RequestResult {
  id: string;
  demonstration: true;
  message: string;
}
export const endpoints = Object.fromEntries(
  [
    "auth",
    "users",
    "services",
    "projects",
    "enquiries",
    "leads",
    "customers",
    "appointments",
    "quotations",
    "media",
    "designs",
    "gallery",
    "testimonials",
    "notifications",
    "analytics",
  ].map((key) => [key, `/api/v1/${key}`]),
);
export const apiConfig = {
  baseUrl: import.meta.env["VITE_API_BASE_URL"] ?? "",
  mode: "demonstration" as const,
};
export async function httpRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!apiConfig.baseUrl) throw new Error("The company service is not connected yet.");
  const response = await fetch(`${apiConfig.baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      typeof error?.detail === "string"
        ? error.detail
        : `Request could not be completed (${response.status}).`,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export const mockApi = {
  async submit(kind: string, data: Record<string, unknown>): Promise<RequestResult> {
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (!data["name"]) throw new Error("Please enter your name.");
    return {
      id: `DEMO-${Date.now()}`,
      demonstration: true,
      message: `Your ${kind} has been prepared in this demonstration. Nothing has been sent to the company.`,
    };
  },
};
export const sampleRecords: BusinessRecord[] = [
  {
    id: "ENQ-001",
    name: "Ananya Rao",
    service: "Modular Kitchens",
    status: "New",
    date: "2026-12-05",
    assignee: "Demo designer",
    notes: "Interested in a warm oak finish.",
  },
  {
    id: "ENQ-002",
    name: "Kiran Kumar",
    service: "Interior Decoration",
    status: "Contacted",
    date: "2026-12-04",
    assignee: "Demo manager",
    notes: "Consultation requested for an apartment.",
  },
  {
    id: "ENQ-003",
    name: "Priya Sharma",
    service: "Wooden Flooring",
    status: "Qualified",
    date: "2026-12-03",
    assignee: "Demo sales",
    notes: "Requires material samples.",
  },
  {
    id: "ENQ-004",
    name: "Vamsi Krishna",
    service: "Cupboards",
    status: "Converted",
    date: "2026-12-02",
    assignee: "Demo designer",
    notes: "Design brief is ready for review.",
  },
  {
    id: "ENQ-005",
    name: "Meera Reddy",
    service: "Window Blinds",
    status: "New",
    date: "2026-12-01",
    assignee: "Demo sales",
    notes: "Follow up on measurements.",
  },
];
export interface QuoteLine {
  quantity: number;
  rate: number;
  labour: number;
}
export function quotationTotal(lines: QuoteLine[], extra: number, discount: number, tax: number) {
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.rate + l.labour, 0) + extra;
  const taxable = Math.max(0, subtotal - discount);
  return { subtotal, tax: (taxable * tax) / 100, total: taxable * (1 + tax / 100) };
}
export function approveVersion(version: number, identity: string, explicit: boolean) {
  if (!explicit || !identity.trim())
    throw new Error("Explicit approval and customer identity are required.");
  return {
    version,
    identity,
    date: new Date().toISOString(),
    status: "Approved" as const,
    demonstration: true,
  };
}
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
