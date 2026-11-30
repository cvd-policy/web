import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ORIGIN } from "../src/lib/routes.js";

const preview = fileURLToPath(new URL("../scripts/preview-csp.mjs", import.meta.url));
let server: ReturnType<typeof spawn> | undefined;
let origin: string;
let pages: Map<string, string>;

beforeAll(async () => {
  server = spawn(process.execPath, [preview], {
    env: { ...process.env, PORT: "0", DIST_DIR: fileURLToPath(new URL("../dist", import.meta.url)) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const lines = createInterface({ input: server.stdout! });
  origin = await new Promise<string>((resolve, reject) => {
    server!.once("error", reject);
    server!.once("exit", (code) => reject(new Error(`Preview exited (${code})`)));
    lines.on("line", (line) => {
      const address = line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (address) resolve(address);
    });
  });

  const sitemap = await fetch(`${origin}/sitemap.xml`).then((response) => response.text());
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  pages = new Map(await Promise.all(paths.map(async (path) => {
    const response = await fetch(origin + path, { redirect: "manual" });
    expect(response.status, path).toBe(200);
    expect(response.headers.get("x-robots-tag"), path).toBeNull();
    expect(response.headers.get("content-security-policy"), path).toContain("script-src 'self'");
    const html = await response.text();
    expect(html, path).toContain(`rel="canonical" href="${ORIGIN}${path}"`);
    return [path, html] as const;
  })));
});

afterAll(() => { server?.kill(); });

describe("published HTTP routes", () => {
  it("all sitemap URLs respond directly with their own canonical and no index block", () => {
    expect(pages.size).toBe(18);
  });

  it("internal navigation, resources and fragments resolve without a JavaScript router", async () => {
    const resources = new Set<string>();
    for (const [path, html] of pages) {
      for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
        const url = new URL(href, origin + path);
        if (url.origin !== origin) continue;
        const destination = pages.get(url.pathname);
        if (destination && url.hash) expect(destination, `${path}: ${href}`).toContain(`id="${url.hash.slice(1)}"`);
        if (!destination) resources.add(url.pathname);
      }
    }
    for (const path of resources) {
      const response = await fetch(origin + path, { method: "HEAD", redirect: "manual" });
      expect(response.status, path).toBe(200);
    }
  });

  it("preserves old directory addresses as permanent redirects with their query", async () => {
    for (const path of pages.keys()) {
      if (path === "/") continue;
      const response = await fetch(`${origin}${path.slice(0, -1)}?key=value`, { redirect: "manual" });
      expect(response.status, path).toBe(301);
      expect(response.headers.get("location"), path).toBe(`${path}?key=value`);
    }
  });

  it.each(["/missing", "/404.html", "/de/missing", "/de/404.html"])("answers %s as a real localized 404", async (path) => {
    const response = await fetch(origin + path);
    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    const html = await response.text();
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).toContain(`<html lang="${path.startsWith("/de/") ? "de" : "en"}">`);
  });

  it.each([
    ["/spec/v1.md", "text/markdown"],
    ["/examples/v1/minimal-report-only.json", "application/json"],
    ["/schema/cvd-policy-1.schema.json", "application/schema+json"],
    ["/.well-known/security.txt", "text/plain"],
    ["/cvd-policy.json", "application/cvd-policy+json"],
    ["/security/cvd.html", "text/html"],
    ["/social/cvd-policy.png", "image/png"],
  ])("serves %s with %s", async (path, mime) => {
    const response = await fetch(origin + path, { method: "HEAD", redirect: "manual" });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")?.split(";")[0]).toBe(mime);
    if (path.startsWith("/security/")) expect(response.headers.get("content-security-policy")).toContain("style-src 'unsafe-inline'");
  });
});
