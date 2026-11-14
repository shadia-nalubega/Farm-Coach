// Ugandan agricultural knowledge base used across Farm Coach.
// Economics are indicative per-unit figures in UGX compiled for planning, not live quotes.

export type Zone = "crescent" | "western" | "northern" | "elgon" | "southwest" | "midnorth";

export const ZONES: Record<Zone, { name: string; nameLg: string; rainfall: string; altitude: string; note: string; monthlyRain: number[] }> = {
  crescent: { name: "Lake Victoria Crescent", nameLg: "Ekitundu kya Nnyanja Nalubaale", rainfall: "1,200–1,500 mm, bimodal", altitude: "1,100–1,300 m", note: "Two reliable seasons. Ideal for coffee (Robusta), matooke, maize, beans and horticulture. Watch for coffee wilt and banana bacterial wilt.", monthlyRain: [60, 80, 160, 230, 170, 70, 55, 80, 110, 150, 160, 100] },
  western: { name: "Western Rangelands (Ankole)", nameLg: "Amalundiro g'Ebugwanjuba", rainfall: "900–1,200 mm, bimodal", altitude: "1,300–1,800 m", note: "Strong dairy and matooke belt. Drier June–August; plan pasture conservation (hay, silage) and water harvesting.", monthlyRain: [55, 75, 120, 160, 100, 30, 20, 50, 90, 130, 130, 85] },
  northern: { name: "Northern Moist Farmlands", nameLg: "Ebitundu by'Obukiikakkono", rainfall: "1,200–1,500 mm, mostly unimodal", altitude: "900–1,200 m", note: "One long season (April–October). Good for maize, sorghum, sesame (simsim), sunflower, soybean and cassava.", monthlyRain: [10, 25, 80, 160, 190, 150, 170, 200, 170, 140, 60, 20] },
  elgon: { name: "Mt Elgon Highlands", nameLg: "Ensozi za Elgon", rainfall: "1,500–2,000 mm, bimodal", altitude: "1,300–2,300 m", note: "Arabica coffee, Irish potatoes, beans and horticulture. Steep slopes: use contour bunds and terraces against erosion.", monthlyRain: [50, 70, 140, 210, 190, 110, 100, 130, 130, 140, 100, 60] },
  southwest: { name: "South-Western Highlands (Kigezi)", nameLg: "Ensozi z'Obugwanjuba-Ddyo", rainfall: "1,000–1,500 mm, bimodal", altitude: "1,500–2,500 m", note: "Cool climate. Irish potatoes, sorghum, vegetables and dairy. Frost risk on high valleys in July.", monthlyRain: [80, 95, 130, 140, 100, 25, 15, 50, 100, 120, 115, 95] },
  midnorth: { name: "Mid-Northern & Lango", nameLg: "Lango ne Wakati", rainfall: "1,100–1,400 mm", altitude: "1,000–1,200 m", note: "Maize, beans, sunflower, citrus and cassava. Longer first season; manage fall armyworm early.", monthlyRain: [15, 40, 100, 170, 170, 120, 130, 160, 150, 140, 70, 25] },
};

export type District = { id: string; name: string; zone: Zone; lat: number; lon: number };
export const DISTRICTS: District[] = [
  { id: "wakiso", name: "Wakiso", zone: "crescent", lat: 0.404, lon: 32.459 },
  { id: "mukono", name: "Mukono", zone: "crescent", lat: 0.353, lon: 32.755 },
  { id: "masaka", name: "Masaka", zone: "crescent", lat: -0.341, lon: 31.736 },
  { id: "jinja", name: "Jinja", zone: "crescent", lat: 0.425, lon: 33.204 },
  { id: "luwero", name: "Luwero", zone: "crescent", lat: 0.849, lon: 32.473 },
  { id: "mbarara", name: "Mbarara", zone: "western", lat: -0.607, lon: 30.654 },
  { id: "kiruhura", name: "Kiruhura", zone: "western", lat: -0.2, lon: 30.85 },
  { id: "hoima", name: "Hoima", zone: "western", lat: 1.431, lon: 31.352 },
  { id: "gulu", name: "Gulu", zone: "northern", lat: 2.775, lon: 32.299 },
  { id: "arua", name: "Arua", zone: "northern", lat: 3.02, lon: 30.911 },
  { id: "lira", name: "Lira", zone: "midnorth", lat: 2.249, lon: 32.9 },
  { id: "mbale", name: "Mbale", zone: "elgon", lat: 1.082, lon: 34.175 },
  { id: "kapchorwa", name: "Kapchorwa", zone: "elgon", lat: 1.4, lon: 34.45 },
  { id: "kabale", name: "Kabale", zone: "southwest", lat: -1.249, lon: 29.99 },
];
export const districtById = (id?: string | null) => DISTRICTS.find((d) => d.id === id);

export type Objective = "income" | "food" | "invest" | "improve";
export type Experience = "none" | "some" | "experienced";

export type Enterprise = {
  id: string;
  name: string;
  nameLg: string;
  category: "Crop" | "Livestock" | "Poultry" | "Fisheries";
  summary: string;
  unit: string;            // what the economics are per
  unitAcres: number;       // land needed per unit (acres)
  costPerUnit: number;     // UGX establishment + running costs per cycle
  revenuePerUnit: number;  // UGX gross revenue per cycle
  cycle: string;
  firstIncomeMonths: number;
  difficulty: 1 | 2 | 3;
  zones: Zone[];
  objectives: Objective[];
  backyard: boolean;
  varieties: string[];
  spacing: string;
  fertilizer: string;
  pests: string[];
  markets: string;
  steps: string[];
  seasonA: string[]; // Mar–Jun activities
  seasonB: string[]; // Sep–Dec activities
};

export const ENTERPRISES: Enterprise[] = [
  {
    id: "coffee", name: "Coffee (Robusta)", nameLg: "Emmwanyi", category: "Crop",
    summary: "Uganda's top export crop. Slow to start (2–3 years) but earns for 20+ years.",
    unit: "1 acre (≈450 trees)", unitAcres: 1, costPerUnit: 2_800_000, revenuePerUnit: 6_400_000,
    cycle: "Perennial; first harvest in year 2–3", firstIncomeMonths: 30, difficulty: 2,
    zones: ["crescent", "western", "midnorth", "elgon"], objectives: ["income", "invest"], backyard: false,
    varieties: ["KR1–KR10 wilt-resistant clones (NaCORI)", "Arabica SL14/SL28 for Elgon highlands"],
    spacing: "3 m × 3 m (Robusta), 2.5 m × 2.5 m (Arabica)",
    fertilizer: "10 kg well-rotted manure per hole at planting; NPK 17:17:17 at 100 g/tree twice a year from year 2.",
    pests: ["Coffee wilt disease", "Black coffee twig borer", "Coffee leaf rust", "Antestia bug"],
    markets: "Sold as kiboko or FAQ to buyers, cooperatives and exporters; UCDA sets quality grades.",
    steps: ["Get certified clonal seedlings from a UCDA-registered nursery", "Dig 2×2×2 ft holes and mix topsoil with manure", "Plant at onset of rains with temporary shade (matooke)", "Mulch, weed and prune; stump old stems after 6–8 years"],
    seasonA: ["Plant seedlings at onset of rains (March)", "Mulch and weed", "Apply fertilizer in April"],
    seasonB: ["Gap-fill dead seedlings (Sept)", "Main harvest Oct–Dec in crescent", "Dry cherries on tarpaulins, never bare ground"],
  },
  {
    id: "matooke", name: "Matooke", nameLg: "Amatooke", category: "Crop",
    summary: "Staple cooking banana with steady weekly demand in every town.",
    unit: "1 acre (≈450 mats)", unitAcres: 1, costPerUnit: 3_200_000, revenuePerUnit: 7_200_000,
    cycle: "Perennial; first bunches in 12–15 months", firstIncomeMonths: 14, difficulty: 2,
    zones: ["crescent", "western", "southwest", "elgon"], objectives: ["food", "income", "invest"], backyard: true,
    varieties: ["NARITA 7, NARITA 17 hybrids (NARO)", "Mbwazirume", "Kibuzi", "Nakitembe"],
    spacing: "3 m × 3 m",
    fertilizer: "20 kg farmyard manure per hole; top-dress with manure or NPK 25:5:5 every rainy season.",
    pests: ["Banana bacterial wilt (BXW)", "Banana weevil", "Nematodes", "Fusarium wilt"],
    markets: "Bunches sold at farm gate to traders or in Kampala markets (Nakasero, Owino, Kalerwe).",
    steps: ["Source clean suckers or tissue-culture plantlets", "Dig 3×3×3 ft holes and add manure", "Remove male buds with a forked stick to stop BXW", "Keep 3 plants per mat: mother, daughter, granddaughter"],
    seasonA: ["Plant suckers in March", "De-sucker and mulch", "Remove male buds weekly"],
    seasonB: ["Gap-fill (Sept)", "Apply manure before rains", "Harvest and sell bunches"],
  },
  {
    id: "maize", name: "Maize", nameLg: "Kasooli", category: "Crop",
    summary: "Fast, low-cost season crop. Good first enterprise to learn on.",
    unit: "1 acre per season", unitAcres: 1, costPerUnit: 1_100_000, revenuePerUnit: 2_000_000,
    cycle: "3.5–4 months per season", firstIncomeMonths: 4, difficulty: 1,
    zones: ["crescent", "western", "northern", "midnorth", "elgon"], objectives: ["food", "income"], backyard: false,
    varieties: ["Longe 10H, Longe 7H hybrids (NARO)", "Longe 5 (OPV, can replant)", "Bazooka (drought tolerant)"],
    spacing: "75 cm × 30 cm, one seed per hole (≈10 kg seed/acre)",
    fertilizer: "50 kg DAP per acre at planting; 50 kg Urea top-dressed at knee height (4–5 weeks).",
    pests: ["Fall armyworm", "Maize streak virus", "Maize lethal necrosis", "Stalk borer"],
    markets: "Sell dry grain to millers, WFP-linked aggregators or local traders; store at <13% moisture.",
    steps: ["Plough and harrow before rains", "Plant certified seed at onset of rains", "Scout for fall armyworm from week 2", "Harvest dry, shell and dry to 13% moisture"],
    seasonA: ["Plant mid-March", "Top-dress urea in April", "Harvest July"],
    seasonB: ["Plant early September", "Weed twice", "Harvest December"],
  },
  {
    id: "broilers", name: "Broilers", nameLg: "Enkoko z'ennyama", category: "Poultry",
    summary: "Quick cash in 6 weeks. Works in a backyard; needs daily care and a market.",
    unit: "500 birds per batch", unitAcres: 0.02, costPerUnit: 6_900_000, revenuePerUnit: 8_750_000,
    cycle: "5–6 weeks per batch", firstIncomeMonths: 2, difficulty: 2,
    zones: ["crescent", "western", "northern", "midnorth", "elgon", "southwest"], objectives: ["income"], backyard: true,
    varieties: ["Cobb 500", "Ross 308 day-old chicks from registered hatcheries"],
    spacing: "10 birds per m² (≈50 m² house for 500 birds)",
    fertilizer: "Feeds: broiler starter (weeks 1–3), finisher (weeks 4–6); ≈2 bags (50 kg) per 100 birds.",
    pests: ["Newcastle disease", "Gumboro", "Coccidiosis", "Heat stress"],
    markets: "Hotels, restaurants, supermarkets and live-bird markets (Kalerwe). Line up buyers before stocking.",
    steps: ["Clean and disinfect the house; set up brooder", "Buy chicks only after confirming a buyer", "Vaccinate: Gumboro day 10 & 18, Newcastle day 7 & 21", "Sell at 2–2.5 kg live weight"],
    seasonA: ["Avoid stocking in peak heat; ventilate", "Two batches March–June"],
    seasonB: ["Stock for December festive demand (start late October)"],
  },
  {
    id: "layers", name: "Layers", nameLg: "Enkoko ezibiika", category: "Poultry",
    summary: "Daily egg income for about 18 months once laying starts at 5 months.",
    unit: "300 birds per cycle", unitAcres: 0.03, costPerUnit: 14_500_000, revenuePerUnit: 24_000_000,
    cycle: "≈20 months (5 months to lay, 15 months laying)", firstIncomeMonths: 5, difficulty: 2,
    zones: ["crescent", "western", "northern", "midnorth", "elgon", "southwest"], objectives: ["income", "invest"], backyard: true,
    varieties: ["Hy-Line Brown", "Lohmann Brown", "Kuroiler (dual-purpose, low-input)"],
    spacing: "4–5 birds per m² deep litter, or battery cages",
    fertilizer: "Chick mash → growers mash → layers mash; ≈120 g feed per bird per day when laying.",
    pests: ["Newcastle disease", "Fowl typhoid", "Coccidiosis", "Mites and lice"],
    markets: "Trays sold to shops, schools and hotels; prices drop when schools close.",
    steps: ["Build a well-ventilated house with laying nests", "Raise chicks with full vaccination schedule", "Switch to layers mash at 18 weeks", "Collect eggs 3× daily and keep records"],
    seasonA: ["Vaccinate against Newcastle every 3 months", "Plan sales around school terms"],
    seasonB: ["Restock chicks so new flock lays when old one is culled"],
  },
  {
    id: "piggery", name: "Piggery", nameLg: "Okulunda embizzi", category: "Livestock",
    summary: "High demand for pork joints. Start with a few sows and grow.",
    unit: "5 sows + fattening piglets per year", unitAcres: 0.1, costPerUnit: 9_500_000, revenuePerUnit: 17_000_000,
    cycle: "Fatteners ready in 6–8 months", firstIncomeMonths: 8, difficulty: 2,
    zones: ["crescent", "western", "northern", "midnorth", "elgon", "southwest"], objectives: ["income", "invest"], backyard: true,
    varieties: ["Large White", "Landrace", "Camborough crosses"],
    spacing: "Sow pen 3 m × 2.5 m; fatteners 1 m² per pig",
    fertilizer: "Sow & weaner meal, then grower/finisher; supplement with sweet potato vines and brewers' waste.",
    pests: ["African swine fever (no vaccine; strict biosecurity)", "Mange", "Worms"],
    markets: "Pork joints, butchers and traders; sell at 80–100 kg live weight.",
    steps: ["Build a concrete-floored sty with a footbath", "Buy healthy gilts from a trusted breeder", "Serve sows at 8 months; farrowing after 114 days", "Deworm every 3 months"],
    seasonA: ["Grow sweet potato vines for feed", "Serve sows for September litters"],
    seasonB: ["Finish fatteners for December pork demand"],
  },
  {
    id: "tilapia", name: "Tilapia (pond)", nameLg: "Engege", category: "Fisheries",
    summary: "Fish ponds suit swampy-edge land with reliable water.",
    unit: "1 pond (≈1,000 m², 3,000 fingerlings)", unitAcres: 0.25, costPerUnit: 7_000_000, revenuePerUnit: 11_400_000,
    cycle: "6–8 months per cycle", firstIncomeMonths: 7, difficulty: 3,
    zones: ["crescent", "western", "northern", "midnorth"], objectives: ["income", "invest"], backyard: false,
    varieties: ["Nile tilapia mono-sex fingerlings from NaFIRRI-certified hatcheries"],
    spacing: "3 fingerlings per m²",
    fertilizer: "Floating pellet feed (32% protein down to 28%); lime pond at 25 g/m² before filling.",
    pests: ["Low oxygen", "Predatory birds", "Theft", "Fungal infections"],
    markets: "Fresh fish to Kampala markets, restaurants and roadside traders; sell at 300–500 g.",
    steps: ["Test water supply year-round", "Dig pond 1–1.5 m deep with inlet and outlet", "Stock mono-sex fingerlings", "Feed 2–3× daily and sample growth monthly"],
    seasonA: ["Fill and stock ponds with the rains"],
    seasonB: ["Harvest for festive demand", "Drain, dry and lime the pond"],
  },
  {
    id: "passion", name: "Passion fruit", nameLg: "Akatunda", category: "Crop",
    summary: "Fruits in 6–8 months with good prices in Kampala and for juice makers.",
    unit: "1 acre (≈650 plants)", unitAcres: 1, costPerUnit: 5_000_000, revenuePerUnit: 12_000_000,
    cycle: "Fruits from month 7 for 2–3 years", firstIncomeMonths: 7, difficulty: 3,
    zones: ["crescent", "western", "elgon", "southwest"], objectives: ["income", "invest"], backyard: true,
    varieties: ["Purple passion (Kawanda hybrid)", "Grafted seedlings on yellow rootstock for wilt resistance"],
    spacing: "3 m between rows × 2 m in row on a trellis",
    fertilizer: "Manure at planting; NPK 17:17:17 at 150 g per plant every 3 months.",
    pests: ["Woodiness virus", "Fusarium wilt", "Fruit flies", "Aphids"],
    markets: "Sold per bag/kg to Nakasero, juice processors and supermarkets.",
    steps: ["Buy grafted seedlings", "Erect a trellis with poles and wire", "Prune and train vines", "Spray against fruit flies at fruiting"],
    seasonA: ["Plant at onset of rains", "Erect trellis"],
    seasonB: ["Prune and fertilize", "Harvest every 2–3 days"],
  },
  {
    id: "dairy", name: "Dairy cattle", nameLg: "Ente z'amata", category: "Livestock",
    summary: "Daily milk income. Needs pasture or zero-grazing and good animal care.",
    unit: "3 cows zero-grazing", unitAcres: 1, costPerUnit: 13_000_000, revenuePerUnit: 16_500_000,
    cycle: "Milk daily; ~300-day lactation", firstIncomeMonths: 1, difficulty: 3,
    zones: ["crescent", "western", "southwest", "elgon"], objectives: ["income", "invest", "food"], backyard: false,
    varieties: ["Friesian", "Friesian × Ankole crosses", "Jersey"],
    spacing: "Zero-grazing unit ≈ 4 m × 3 m per cow; 1 acre Napier/Brachiaria feeds 3 cows",
    fertilizer: "Napier grass fertilized with cow manure and slurry; dairy meal 1 kg per 2 litres above 7 litres.",
    pests: ["East Coast fever (ticks)", "Mastitis", "Foot and mouth disease", "Trypanosomiasis"],
    markets: "Sell to milk collection centres, coolers or directly to neighbours and cafés.",
    steps: ["Plant 1 acre of fodder before buying cows", "Build a zero-grazing unit with a feed trough", "Buy in-calf heifers vaccinated against FMD", "Spray against ticks weekly"],
    seasonA: ["Plant and expand Napier", "Make silage from excess grass"],
    seasonB: ["Make hay before the dry spell", "Plan AI serving"],
  },
];
export const enterpriseById = (id: string) => ENTERPRISES.find((e) => e.id === id);

export const grossMargin = (e: Enterprise, units = 1) => (e.revenuePerUnit - e.costPerUnit) * units;

export const formatUGX = (n: number) => `UGX ${Math.round(n).toLocaleString("en-US")}`;
export const compactUGX = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1_000_000) return `UGX ${(n / 1_000_000).toFixed(a >= 10_000_000 ? 0 : 1)}M`;
  if (a >= 1_000) return `UGX ${Math.round(n / 1000)}K`;
  return `UGX ${n}`;
};

// Indicative market prices (UGX). Collected as a reference set; not a live feed.
export const MARKETS = ["Owino (St. Balikuddembe)", "Nakasero", "Kalerwe", "Mbarara Central", "Gulu Main", "Mbale Central"] as const;
export type MarketName = (typeof MARKETS)[number];
export type PriceRow = { commodity: string; unit: string; wholesale: Record<MarketName, number>; retail: number; trend: "up" | "down" | "flat" };
export const PRICES: PriceRow[] = [
  { commodity: "Matooke", unit: "medium bunch", wholesale: { "Owino (St. Balikuddembe)": 18000, Nakasero: 20000, Kalerwe: 17000, "Mbarara Central": 11000, "Gulu Main": 25000, "Mbale Central": 19000 }, retail: 25000, trend: "up" },
  { commodity: "Maize grain", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 1100, Nakasero: 1200, Kalerwe: 1050, "Mbarara Central": 1000, "Gulu Main": 850, "Mbale Central": 950 }, retail: 1500, trend: "down" },
  { commodity: "Maize flour (posho)", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 2400, Nakasero: 2600, Kalerwe: 2300, "Mbarara Central": 2500, "Gulu Main": 2200, "Mbale Central": 2300 }, retail: 3000, trend: "flat" },
  { commodity: "Beans (Nambale)", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 4200, Nakasero: 4500, Kalerwe: 4000, "Mbarara Central": 3800, "Gulu Main": 3600, "Mbale Central": 3700 }, retail: 5000, trend: "up" },
  { commodity: "Robusta coffee (FAQ)", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 13500, Nakasero: 13800, Kalerwe: 13300, "Mbarara Central": 13000, "Gulu Main": 12500, "Mbale Central": 13200 }, retail: 14500, trend: "up" },
  { commodity: "Eggs", unit: "tray of 30", wholesale: { "Owino (St. Balikuddembe)": 12000, Nakasero: 13000, Kalerwe: 11500, "Mbarara Central": 11000, "Gulu Main": 12500, "Mbale Central": 11500 }, retail: 14000, trend: "flat" },
  { commodity: "Broiler (live)", unit: "bird ~2 kg", wholesale: { "Owino (St. Balikuddembe)": 17000, Nakasero: 18500, Kalerwe: 16500, "Mbarara Central": 16000, "Gulu Main": 17500, "Mbale Central": 16500 }, retail: 22000, trend: "flat" },
  { commodity: "Pork", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 13000, Nakasero: 14000, Kalerwe: 12500, "Mbarara Central": 12000, "Gulu Main": 11000, "Mbale Central": 12000 }, retail: 16000, trend: "up" },
  { commodity: "Tilapia (fresh)", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 14000, Nakasero: 16000, Kalerwe: 13500, "Mbarara Central": 15000, "Gulu Main": 13000, "Mbale Central": 14500 }, retail: 18000, trend: "up" },
  { commodity: "Passion fruit", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 4500, Nakasero: 5500, Kalerwe: 4200, "Mbarara Central": 3800, "Gulu Main": 5000, "Mbale Central": 4000 }, retail: 7000, trend: "down" },
  { commodity: "Milk (raw)", unit: "litre", wholesale: { "Owino (St. Balikuddembe)": 1500, Nakasero: 1600, Kalerwe: 1400, "Mbarara Central": 900, "Gulu Main": 1700, "Mbale Central": 1300 }, retail: 2000, trend: "down" },
  { commodity: "Tomatoes", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 2500, Nakasero: 3000, Kalerwe: 2300, "Mbarara Central": 2200, "Gulu Main": 3200, "Mbale Central": 2000 }, retail: 4000, trend: "up" },
  { commodity: "Irish potatoes", unit: "kg", wholesale: { "Owino (St. Balikuddembe)": 1800, Nakasero: 2000, Kalerwe: 1700, "Mbarara Central": 1400, "Gulu Main": 2300, "Mbale Central": 1500 }, retail: 2500, trend: "flat" },
];
export const PRICES_AS_OF = "November 2026 (indicative)";
