import { readFile } from "node:fs/promises";
import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  appType: "custom",
  plugins: [svelte(), {
    name: "cvd-static-pages",
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        if (!request.headers.accept?.includes("text/html") || !request.url) return next();
        const url = new URL(request.url, "http://localhost");
        if (url.pathname.includes(".") && !url.pathname.endsWith("/404.html")) return next();
        try {
          const { pages, renderPage } = await server.ssrLoadModule("/src/prerender.ts") as typeof import("./src/prerender.js");
          const page = pages.find(({ path, id }) => path === url.pathname && id !== "notFound");
          if (!page && pages.some(({ path }) => path === url.pathname + "/")) {
            response.writeHead(301, { Location: url.pathname + "/" + url.search }).end();
            return;
          }
          const template = await readFile(new URL("./index.html", import.meta.url), "utf8");
          const lang = page?.lang ?? (url.pathname.startsWith("/de/") ? "de" : "en");
          const html = renderPage(template, page?.id ?? "notFound", lang, ["/src/styles/main.scss"],
            page?.tool ? ["/src/main.ts"] : [], true);
          const document = await server.transformIndexHtml(request.url, html);
          response.writeHead(page ? 200 : 404, { "Content-Type": "text/html; charset=utf-8" }).end(document);
        } catch (error) {
          next(error);
        }
      });
    },
  }],
  build: { target: "es2022" },
  server: { port: 5173 },
  test: {
    // The pure parts of the site: the ones that turn a document into something
    // a user publishes, where a mistake is a mistake on someone else's domain.
    include: ["test/**/*.test.ts"],
    // Node has btoa, Blob, CompressionStream and TextEncoder, so nothing here
    // needs a simulated DOM.
    environment: "node",
  },
});
