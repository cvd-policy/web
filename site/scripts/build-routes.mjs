import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const temp = await mkdtemp(join(root, ".prerender-"));
const noindex = process.env.SITE_NOINDEX === "1";

try {
  await build({ root, build: {
    manifest: true,
    rollupOptions: { input: { style: join(root, "src/styles/main.scss"), tool: join(root, "src/main.ts") } },
  } });
  await build({ root, publicDir: false, build: { ssr: "src/prerender.ts", outDir: temp } });

  const { pages, renderPage, sitemap } = await import(pathToFileURL(join(temp, "prerender.js")).href);
  const manifest = JSON.parse(await readFile(join(dist, ".vite/manifest.json"), "utf8"));
  const template = await readFile(join(root, "index.html"), "utf8");
  const styles = ["/" + manifest["src/styles/main.scss"].file];
  const tool = ["/" + manifest["src/main.ts"].file];

  for (const page of pages) {
    const destination = join(dist, page.path, page.path.endsWith("/") ? "index.html" : "");
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, renderPage(template, page.id, page.lang, styles, page.tool ? tool : [], noindex));
  }
  await writeFile(join(dist, "sitemap.xml"), sitemap());
  if (noindex) {
    const path = join(dist, "_headers");
    const headers = await readFile(path, "utf8");
    await writeFile(path, headers.replace(/^\/\*\r?\n/m, "/*\n  X-Robots-Tag: noindex\n"));
  }
  console.log(`${pages.length} static HTML pages written`);
} finally {
  await rm(temp, { recursive: true, force: true });
  await rm(join(dist, ".vite"), { recursive: true, force: true });
}
