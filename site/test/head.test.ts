import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LANGS, ORIGIN, ROUTES, ROUTE_IDS, isTool, routePath, routeUrl } from "../src/lib/routes.js";

const read = (path: string) => readFileSync(new URL(`../dist${path}`, import.meta.url), "utf8");
const htmlList = LANGS.flatMap((lang) => ROUTE_IDS.filter((id) => ROUTES[id].index).map((id) => ({
  lang, id, html: read(`${routePath(id, lang)}index.html`),
})));

describe("prerendered pages", () => {
  it.each(htmlList.map(({ lang, id }) => [lang, id] as const))("delivers %s %s without JS", (lang, id) => {
    const { html } = htmlList.find((page) => page.lang === lang && page.id === id)!;
    const path = routePath(id, lang);
    const canonical = routeUrl(id, lang);
    expect(html).toContain(`<html lang="${lang}">`);
    expect(html).toContain(`<link rel="canonical" href="${canonical}">`);
    for (const hreflang of [...LANGS, "x-default" as const]) {
      const target = routeUrl(id, hreflang === "x-default" ? "en" : hreflang);
      expect(html).toContain(`<link rel="alternate" hreflang="${hreflang}" href="${target}">`);
    }
    expect(html).not.toMatch(/<meta name="robots"|<button\b/);
    expect(html).toMatch(/<main id="main"[^>]*>[\s\S]*<h1>[^<]+<\/h1>[\s\S]*<p[^>]*>[\s\S]*<\/main>/);
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toContain(`aria-current="page"`);
    expect(html).toContain(`href="${routePath("guide", lang)}"`);
    expect(html).toContain(`href="${routePath("home", lang)}"`);
    const modules = html.match(/<script type="module" src="\/assets\/[^"]+\.js"/g) ?? [];
    expect(modules, path).toHaveLength(isTool(id) ? 1 : 0);
    if (isTool(id)) {
      expect(html).toContain("<noscript>");
      // Reader guidance stays in the initial HTML but doesn't push the tool below it.
      expect(html).toMatch(/<div id="tool" data-tool="[^"]+"[^>]*><\/div>[\s\S]*<h2 id="tool-help">/);
    }
    expect(html).toContain(`property="og:locale" content="${lang === "de" ? "de_DE" : "en_GB"}"`);
    expect(html).toContain(`property="og:image" content="${ORIGIN}/social/cvd-policy.png"`);
    const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
    const data = JSON.parse(json!);
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@graph"]).toContainEqual(expect.objectContaining({
      "@type": "WebPage", url: canonical, inLanguage: lang, isPartOf: { "@id": `${ORIGIN}/#website` },
    }));
    if (id === "home" && lang === "en") expect(data["@graph"]).toContainEqual(expect.objectContaining({
      "@type": "WebSite", "@id": `${ORIGIN}/#website`, name: "CVD Policy", url: `${ORIGIN}/`,
    }));
  });

  it("has a distinct title and description for each language page", () => {
    for (const [regex, min] of [
      [/<title>([^<]+)<\/title>/, 0],
      [/<meta name="description" content="([^"]+)"/, 20],
    ] as const) {
      const values = htmlList.map(({ html }) => html.match(regex)?.[1]);
      expect(values.every((value) => value && value.length > min)).toBe(true);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("builds a sitemap of canonical URLs only, without fabricated dates", () => {
    const sitemap = read("/sitemap.xml");
    expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]))
      .toEqual(htmlList.map(({ lang, id }) => routeUrl(id, lang)));
    expect(sitemap).not.toContain("lastmod");
    expect(read("/robots.txt")).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  });

  it("ships a raster social image of the advertised size", () => {
    const image = readFileSync(new URL("../dist/social/cvd-policy.png", import.meta.url));
    expect(image.subarray(1, 4).toString()).toBe("PNG");
    expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});
