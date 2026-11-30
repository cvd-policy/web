import { render } from "svelte/server";
import App from "./App.svelte";
import { pageHead } from "./lib/head.js";
import { withLocale } from "./lib/i18n.svelte.js";
import { LANGS, ROUTES, ROUTE_IDS, isTool, routePath, routeUrl, type Lang, type RouteId } from "./lib/routes.js";

export const pages = LANGS.flatMap((lang) => ROUTE_IDS.map((id) => ({
  id, lang, path: routePath(id, lang), tool: isTool(id),
})));

export function renderPage(
  template: string, route: RouteId, lang: Lang, styles: readonly string[], scripts: readonly string[], noindex = false,
): string {
  const { body } = render(App, { props: { route }, context: withLocale(lang) });
  return template
    .replace('lang="en"', `lang="${lang}"`)
    .replace("<!-- head -->", () => pageHead(route, lang, noindex))
    .replace("<!-- styles -->", () => styles.map((url) => `<link rel="stylesheet" href="${url}">`).join("\n    "))
    .replace("<!-- body -->", () => body)
    .replace("<!-- scripts -->", () => scripts.map((url) => `<script type="module" src="${url}"></script>`).join("\n    "));
}

export function sitemap() {
  const entries = LANGS.flatMap((lang) => ROUTE_IDS.filter((id) => ROUTES[id].index).map((id) => {
    const alternates = [...LANGS, "x-default" as const].map((alternate) =>
      `    <xhtml:link rel="alternate" hreflang="${alternate}" href="${routeUrl(id, alternate === "x-default" ? "en" : alternate)}"/>`);
    return [`  <url>`, `    <loc>${routeUrl(id, lang)}</loc>`, ...alternates, `  </url>`].join("\n");
  }));
  return ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries, "</urlset>\n"].join("\n");
}
