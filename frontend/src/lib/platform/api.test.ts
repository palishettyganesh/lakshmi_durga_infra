import { describe, it, expect } from "vitest";
import { approveVersion, quotationTotal, apiConfig, mockApi } from "./api";
import { company, services } from "./data";
describe("Company rules", () => {
  it("uses the catalogue company phone", () => expect(company.phone).toBe("9948597692"));
  it("includes all twelve brief services", () =>
    expect(services.map((s) => s.name)).toEqual([
      "Artificial Grass Walls",
      "Vertical Gardens",
      "3D Wallpapers",
      "Customised Wallpapers",
      "Wooden Flooring",
      "Vinyl Flooring",
      "Window Blinds",
      "PVC Ceilings",
      "Profile Doors",
      "Modular Kitchens",
      "Cupboards",
      "Interior Decoration",
    ]));
  it("does not connect a second backend", () => expect(apiConfig.mode).toBe("demonstration"));
  it("labels submissions as demonstrations", async () =>
    expect((await mockApi.submit("enquiry", { name: "Test customer" })).demonstration).toBe(true));
  it("requires explicit customer approval", () =>
    expect(() => approveVersion(2, "Customer", false)).toThrow());
  it("requires a customer identity", () => expect(() => approveVersion(2, "", true)).toThrow());
  it("associates approval with a specific version", () =>
    expect(approveVersion(3, "Customer", true).version).toBe(3));
  it("calculates quantity, labour, extras, discount and configurable tax", () =>
    expect(quotationTotal([{ quantity: 2, rate: 100, labour: 50 }], 10, 20, 10)).toEqual({
      subtotal: 260,
      tax: 24,
      total: 264,
    }));
  it("does not assume material rates or tax", () =>
    expect(quotationTotal([{ quantity: 1, rate: 0, labour: 0 }], 0, 0, 0).total).toBe(0));
});
