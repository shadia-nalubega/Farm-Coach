import { XMLParser } from "fast-xml-parser";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// paged: WordPress feeds that accept ?paged=N, letting each refresh reach older verified stories too.
const sources = [
  {
    organization: "Ministry of Agriculture, Animal Industry and Fisheries (MAAIF)",
    feed: "https://www.agriculture.go.ug/feed/",
    paged: true,
    defaultCountry: "Uganda",
    fallbackCategory: "Government Policies and Programmes",
  },
  {
    organization: "National Agricultural Research Organisation (NARO)",
    feed: "https://news.naro.go.ug/feed/",
    paged: true,
    defaultCountry: "Uganda",
    fallbackCategory: "Agricultural Research and Innovation",
  },
  {
    organization: "Coffee Department, MAAIF (formerly UCDA)",
    feed: "https://ugandacoffee.go.ug/rss.xml",
    defaultCountry: "Uganda",
    fallbackCategory: "Crop Farming",
  },
  {
    organization: "National Animal Genetic Resources Centre and Data Bank (NAGRC&DB)",
    feed: "https://nagrc.go.ug/feed/",
    paged: true,
    defaultCountry: "Uganda",
    fallbackCategory: "Livestock and Poultry",
  },
  {
    organization: "ASARECA",
    feed: "https://www.asareca.org/feed/",
    paged: true,
    defaultCountry: "Eastern and Central Africa",
    fallbackCategory: "Agricultural Research and Innovation",
  },
  {
    organization: "East African Community — Agriculture and Food Security",
    feed: "https://www.eac.int/press-releases/141-agriculture-food-security?format=feed&type=rss",
    defaultCountry: "East Africa",
    fallbackCategory: "Government Policies and Programmes",
  },
  {
    organization: "International Institute of Tropical Agriculture (IITA)",
    feed: "https://blogs.iita.org/feed/",
    paged: true,
    defaultCountry: "International research",
    fallbackCategory: "Agricultural Research and Innovation",
  },
  {
    organization: "Ministry of Agriculture and Livestock Development, Kenya",
    feed: "https://www.kilimo.go.ke/feed/",
    defaultCountry: "Kenya",
    fallbackCategory: "Government Policies and Programmes",
    paged: true,
  },
  {
    organization: "AGRA",
    feed: "https://agra.org/feed/",
    defaultCountry: "East Africa",
    fallbackCategory: "Agribusiness and Investment",
    paged: true,
  },
  {
    organization: "Farm Africa",
    feed: "https://farmafrica.org/feed/",
    defaultCountry: "East Africa",
    fallbackCategory: "Farmer Success Stories",
    paged: true,
  },
  {
    organization: "CIMMYT",
    feed: "https://www.cimmyt.org/feed/",
    defaultCountry: "International research",
    fallbackCategory: "Agricultural Research and Innovation",
    paged: true,
  },
] as const satisfies readonly {
  organization: string;
  feed: string;
  defaultCountry: string;
  fallbackCategory: string;
  paged?: boolean;
}[];
const PAGES = 3;

type FeedItem = {
  title: string;
  url: string;
  published: string;
  summary: string;
  image: string | null;
};
type XmlRecord = {
  [key: string]: unknown;
  link?: unknown;
  guid?: unknown;
  id?: unknown;
  enclosure?: unknown;
  content?: unknown;
  thumbnail?: unknown;
  description?: unknown;
  summary?: unknown;
  encoded?: unknown;
  rss?: unknown;
  channel?: unknown;
  feed?: unknown;
  item?: unknown;
  entry?: unknown;
  title?: unknown;
  pubDate?: unknown;
  published?: unknown;
  updated?: unknown;
  date?: unknown;
};
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  removeNSPrefix: true,
  processEntities: true,
  parseTagValue: false,
});
const array = <T>(value: T | T[] | undefined): T[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];
const text = (value: unknown): string =>
  typeof value === "string" || typeof value === "number"
    ? String(value)
    : value && typeof value === "object" && "#text" in value
      ? String(value["#text"])
      : "";

function plain(value: unknown, maximum = 480) {
  const cleaned = text(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maximum) return cleaned;
  return `${cleaned.slice(0, maximum).replace(/\s+\S*$/, "")}…`;
}

function validUrl(value: unknown) {
  const candidate = text(value).trim();
  try {
    const url = new URL(candidate);
    if (!["https:", "http:"].includes(url.protocol)) return null;
    if (url.hostname === "blogs.iita.org") url.protocol = "https:";
    url.hash = "";
    for (const key of [...url.searchParams.keys()])
      if (/^utm_|^fbclid$/i.test(key)) url.searchParams.delete(key);
    return url.toString();
  } catch {
    return null;
  }
}

function itemLink(item: XmlRecord) {
  const link = item.link;
  if (Array.isArray(link)) {
    const alternate = link.find(
      (entry) =>
        entry && typeof entry === "object" && (!("rel" in entry) || entry.rel === "alternate"),
    );
    return validUrl(
      alternate && typeof alternate === "object" && "href" in alternate
        ? alternate.href
        : alternate,
    );
  }
  if (link && typeof link === "object" && "href" in link) return validUrl(link.href);
  return validUrl(link ?? item.guid ?? item.id);
}

function itemImage(item: XmlRecord) {
  const enclosure = Array.isArray(item.enclosure) ? item.enclosure[0] : item.enclosure;
  const media = item.content ?? item.thumbnail;
  const mediaItem = Array.isArray(media) ? media[0] : media;
  const embedded = [item.description, item.summary, item.encoded]
    .map(text)
    .join(" ")
    .match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
  const candidates = [
    enclosure && typeof enclosure === "object" && "url" in enclosure ? enclosure.url : null,
    mediaItem && typeof mediaItem === "object" && "url" in mediaItem
      ? mediaItem.url
      : text(mediaItem),
    embedded,
  ];
  for (const candidate of candidates) {
    const url = validUrl(candidate);
    if (url?.startsWith("https://")) return url;
  }
  return null;
}

export function parseAgriculturalFeed(xml: string): FeedItem[] {
  const document = parser.parse(xml) as XmlRecord;
  const rss = document.rss && typeof document.rss === "object" ? (document.rss as XmlRecord) : null;
  const channel =
    rss?.channel && typeof rss.channel === "object" ? (rss.channel as XmlRecord) : null;
  const feed =
    document.feed && typeof document.feed === "object" ? (document.feed as XmlRecord) : null;
  const rdf =
    document["RDF"] && typeof document["RDF"] === "object" ? (document["RDF"] as XmlRecord) : null;
  const entries = array(
    (channel?.item ?? feed?.entry ?? rdf?.item) as XmlRecord | XmlRecord[] | undefined,
  );
  return entries.flatMap((item) => {
    const title = plain(item.title, 220);
    const url = itemLink(item);
    const published = text(item.pubDate ?? item.published ?? item.updated ?? item.date);
    const date = new Date(published);
    const summary = plain(item.description ?? item.summary ?? item.encoded);
    if (
      !title ||
      !url ||
      !summary ||
      !Number.isFinite(date.getTime()) ||
      date.getTime() > Date.now() + 2 * 86400000
    )
      return [];
    return [{ title, url, published: date.toISOString(), summary, image: itemImage(item) }];
  });
}

export function newsCategory(title: string, summary: string, fallback: string) {
  const value = `${title} ${summary}`.toLowerCase();
  if (
    /grant|training|scholarship|fellowship|apply|application|call for|funding opportunity/.test(
      value,
    )
  )
    return "Training, Grants and Opportunities";
  if (/farmer stor|success stor|meet the farmer/.test(value)) return "Farmer Success Stories";
  if (/climate|drought|flood|rainfall|irrigation|resilien|soil health/.test(value))
    return "Climate-Smart Agriculture";
  if (/market|trade|export|price|buyer|value chain/.test(value))
    return "Agricultural Markets and Trade";
  if (/livestock|poultry|cattle|dairy|goat|pig|fish|animal|veterinary/.test(value))
    return "Livestock and Poultry";
  if (/agribusiness|investment|finance|entrepreneur|processing|value addition/.test(value))
    return "Agribusiness and Investment";
  if (/research|study|variety|innovation|technology|scientist|trial/.test(value))
    return "Agricultural Research and Innovation";
  if (/crop|seed|bean|maize|cassava|banana|coffee|planting|harvest/.test(value))
    return "Crop Farming";
  return fallback;
}

function countryFor(content: string, fallback: string) {
  const countries = [
    "Uganda",
    "Kenya",
    "Tanzania",
    "Rwanda",
    "Burundi",
    "South Sudan",
    "Ethiopia",
    "Somalia",
    "Democratic Republic of the Congo",
    "Nigeria",
    "Cameroon",
    "Ghana",
    "Malawi",
    "Mozambique",
    "Zambia",
    "Zimbabwe",
  ];
  const matches = countries.filter((country) =>
    content.toLowerCase().includes(country.toLowerCase()),
  );
  return matches.length > 1 ? "East Africa" : (matches[0] ?? fallback);
}

async function importSource(client: SupabaseClient<Database>, source: (typeof sources)[number]) {
  const attempted = new Date().toISOString();
  try {
    const paged = "paged" in source && source.paged;
    const items: FeedItem[] = [];
    for (let page = 1; page <= (paged ? PAGES : 1); page++) {
      const url =
        page === 1
          ? source.feed
          : `${source.feed}${source.feed.includes("?") ? "&" : "?"}paged=${page}`;
      let response: Response;
      try {
        response = await fetch(url, {
          headers: {
            Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
            "Accept-Encoding": "identity",
            "User-Agent": "FarmCoachNews/1.0",
          },
          signal: AbortSignal.timeout(20000),
          cache: "no-store",
        });
      } catch (error) {
        if (page === 1) throw error;
        break;
      } // older pages are optional
      if (!response.ok) {
        if (page === 1) throw new Error(`Publisher feed returned ${response.status}.`);
        break;
      }
      const xml = await response.text();
      if (xml.length > 5_000_000) throw new Error("Publisher feed exceeded the safe size limit.");
      const found = parseAgriculturalFeed(xml);
      if (!found.length) break;
      items.push(...found.slice(0, 20));
    }
    const retrieved = new Date().toISOString();
    const rows = items.map((item) => ({
      source_organization: source.organization,
      original_url: item.url,
      feed_url: source.feed,
      publication_date: item.published,
      retrieved_at: retrieved,
      title: item.title,
      summary: item.summary,
      category: newsCategory(item.title, item.summary, source.fallbackCategory),
      country: countryFor(`${item.title} ${item.summary}`, source.defaultCountry),
      image_url: item.image,
      image_attribution: item.image
        ? `Image supplied through the ${source.organization} feed; rights remain with the publisher.`
        : null,
      dedupe_key: `${item.title
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, " ")
        .trim()}-${item.published.slice(0, 10)}`,
    }));
    // Paged feeds can repeat a story across pages; one upsert must not touch the same key twice.
    const unique = [...new Map(rows.map((row) => [row.dedupe_key, row])).values()].filter(
      (row, i, all) => all.findIndex((other) => other.original_url === row.original_url) === i,
    );
    // Publishers sometimes retitle or redate a story; keep the first verified copy of each original URL.
    const existing = unique.length
      ? await client
          .from("news_articles")
          .select("original_url")
          .in(
            "original_url",
            unique.map((row) => row.original_url),
          )
      : { data: [] };
    const known = new Set((existing.data ?? []).map((row) => row.original_url));
    const fresh = unique.filter((row) => !known.has(row.original_url));
    if (fresh.length) {
      const result = await client
        .from("news_articles")
        .upsert(fresh, { onConflict: "dedupe_key", ignoreDuplicates: true });
      if (result.error) {
        console.error("news upsert", source.organization, result.error.message);
        throw new Error("Verified stories could not be saved.");
      }
    }
    await client.from("news_source_status").upsert({
      source_organization: source.organization,
      feed_url: source.feed,
      last_attempt_at: attempted,
      last_success_at: retrieved,
      status: "available",
      error: null,
    });
    return { organization: source.organization, found: unique.length };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Publisher feed unavailable.";
    await client.from("news_source_status").upsert({
      source_organization: source.organization,
      feed_url: source.feed,
      last_attempt_at: attempted,
      status: "unavailable",
      error: message,
    });
    return { organization: source.organization, found: 0, error: message };
  }
}

export async function importAgriculturalNews(client: SupabaseClient<Database>) {
  const results = await Promise.all(sources.map((source) => importSource(client, source)));
  return {
    articlesFound: results.reduce((total, result) => total + result.found, 0),
    sources: results,
  };
}
