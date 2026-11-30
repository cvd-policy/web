import { LANGS, ORIGIN, ROUTES, routeUrl, type Lang, type RouteId } from "./routes.js";

const SITE_ID = `${ORIGIN}/#website`;
const IMAGE = `${ORIGIN}/social/cvd-policy.png`;
const LOCALE = { en: "en_GB", de: "de_DE" };
const IMAGE_ALT = {
  en: "CVD Policy. A JSON document linked from security.txt.",
  de: "CVD Policy. Ein JSON-Dokument, verlinkt aus security.txt.",
};

export const escapeHtml = (text: string) => text
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function pageHead(route: RouteId, lang: Lang, noindex: boolean) {
  const [title, description] = ROUTES[route][lang];
  const canonical = routeUrl(route, lang);
  const other = lang === "en" ? "de" : "en";
  const index = ROUTES[route].index;
  const meta = (type: "name" | "property", key: string, value: string) =>
    `<meta ${type}="${key}" content="${escapeHtml(value)}">`;
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    meta("name", "description", description),
  ];
  if (noindex || !index) tags.push(meta("name", "robots", "noindex, nofollow"));
  if (!index) return tags.join("\n    ");

  tags.push(
    `<link rel="canonical" href="${canonical}">`,
    ...[...LANGS, "x-default" as const].map((alternate) =>
      `<link rel="alternate" hreflang="${alternate}" href="${routeUrl(route, alternate === "x-default" ? "en" : alternate)}">`),
    ...Object.entries({
      "og:type": "website",
      "og:site_name": "CVD Policy",
      "og:url": canonical,
      "og:title": title,
      "og:description": description,
      "og:locale": LOCALE[lang],
      "og:locale:alternate": LOCALE[other],
      "og:image": IMAGE,
      "og:image:alt": IMAGE_ALT[lang],
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:type": "image/png",
    }).map(([key, value]) => meta("property", key, value)),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:image:alt", IMAGE_ALT[lang]),
  );
  const graph = [
    ...(route === "home" && lang === "en" ? [{
      "@type": "WebSite", "@id": SITE_ID, name: "CVD Policy",
      alternateName: ["CVD Policy Format", "cvd-policy.eu"], url: `${ORIGIN}/`,
      inLanguage: LANGS,
    }] : []),
    {
      "@type": "WebPage", "@id": `${canonical}#webpage`, name: title,
      description, url: canonical, inLanguage: lang, isPartOf: { "@id": SITE_ID },
    },
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c");
  tags.push(`<script type="application/ld+json">${json}</script>`);
  return tags.join("\n    ");
}
