import { describe, expect, it } from "vitest";
import { recommend } from "./recommend";
import { enterpriseById, grossMargin } from "./data";

describe("recommend", () => {
  it("does not rank tilapia or coffee first for a backyard beginner", () => {
    const r = recommend({ objective: "income", land: "backyard", district: "wakiso", experience: "none", capital: 8_000_000 });
    expect(["coffee", "tilapia", "maize"]).not.toContain(r[0]!.enterprise.id);
    expect(r[0]!.enterprise.backyard).toBe(true);
  });
  it("marks coffee unsuitable for Kabale's climate", () => {
    const r = recommend({ objective: "income", land: 5, district: "kabale", experience: "some", capital: 20_000_000 });
    expect(r.find((x) => x.enterprise.id === "coffee")!.cautions).toContain("Your district's climate is not ideal for it");
  });
  it("computes gross margin as revenue minus cost", () => {
    const maize = enterpriseById("maize")!;
    expect(grossMargin(maize, 2)).toBe(1_800_000);
  });
});
