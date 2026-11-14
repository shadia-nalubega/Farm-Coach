import { ENTERPRISES, districtById, grossMargin, type Enterprise, type Experience, type Objective } from "./data";

export type Assessment = {
  objective: Objective;
  land: "backyard" | number; // acres
  district: string;
  experience: Experience;
  capital: number; // UGX
};

export type Recommendation = {
  enterprise: Enterprise;
  score: number;      // 0–100
  units: number;      // how many economic units the user can start with
  startCost: number;
  margin: number;     // gross margin per cycle at that scale
  reasons: string[];
  cautions: string[];
};

export function recommend(a: Assessment): Recommendation[] {
  const zone = districtById(a.district)?.zone;
  const acres = a.land === "backyard" ? 0.05 : a.land;
  return ENTERPRISES.map((e) => {
    const reasons: string[] = [];
    const cautions: string[] = [];
    let score = 0;

    // Agro-ecological fit (30)
    if (zone && e.zones.includes(zone)) { score += 30; reasons.push("Grows well in your district's climate"); }
    else cautions.push("Your district's climate is not ideal for it");

    // Land fit (20)
    const landOk = a.land === "backyard" ? e.backyard && e.unitAcres <= 0.1 : acres >= e.unitAcres * 0.5;
    if (landOk) { score += 20; reasons.push(a.land === "backyard" ? "Fits in a backyard" : "Fits the land you have"); }
    else cautions.push(a.land === "backyard" ? "Needs more space than a backyard" : `Needs about ${e.unitAcres} acre(s)`);

    // Capital fit (25)
    const capitalUnits = a.capital / e.costPerUnit;
    const landUnits = acres / e.unitAcres;
    const maxUnits = Math.min(capitalUnits, landUnits);
    if (capitalUnits >= 1) { score += 25; reasons.push("Affordable with your capital"); }
    else if (capitalUnits >= 0.4) { score += 12; cautions.push("You can start small, at below a full unit"); }
    else cautions.push("Costs more than your capital allows");

    // Experience fit (15)
    const expLevel = a.experience === "none" ? 1 : a.experience === "some" ? 2 : 3;
    if (expLevel >= e.difficulty) { score += 15; if (e.difficulty === 1) reasons.push("Beginner friendly"); }
    else { score += 5; cautions.push("Needs more experience; start small and get training"); }

    // Objective fit (10)
    if (e.objectives.includes(a.objective)) { score += 10; reasons.push("Matches your goal"); }

    const units = Math.max(0, Math.round(Math.max(0.25, Math.min(maxUnits, 20)) * 4) / 4);
    const scale = Math.min(units, Math.max(maxUnits, 0.25));
    return {
      enterprise: e,
      score: Math.min(100, score),
      units: scale,
      startCost: e.costPerUnit * scale,
      margin: grossMargin(e, scale),
      reasons,
      cautions,
    };
  }).sort((x, y) => y.score - x.score || y.margin - x.margin);
}
