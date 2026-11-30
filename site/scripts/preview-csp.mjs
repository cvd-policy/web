// Serves the built site with the real Content-Security-Policy.
//
// `vite dev` never applies site/public/_headers, so the CSP the public gets is
// the one thing local work never exercises. That gap shipped a blank page once:
// Ajv builds validators with `new Function`, `script-src 'self'` refuses, and
// the application died while loading. Everything looked fine in dev and in the
// tests, because neither has a CSP.
//
//   npm run build && npm run preview:csp -w site
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, realpathSync } from "node:fs";
import { join, extname, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(process.env["DIST_DIR"] ?? join(here, "..", "dist"));
const port = Number(process.env["PORT"] ?? 5199);

if (!existsSync(dist)) {
  console.error("site/dist is not there. Run `npm run build` at the repository root first.");
  process.exit(1);
}

const headerFile = readFileSync(join(dist, "_headers"), "utf8");

const rules = [...headerFile.matchAll(/^(\/\S*)\n((?:[ \t]+\S.*\n)+)/gm)]
  .map(([, path, block]) => ({
    path,
    headers: Object.fromEntries([...block.matchAll(/^\s+([^:\n]+):[ \t]*(.+)$/gm)]
      .map(([, name, value]) => [name.toLowerCase(), value.trim()])),
  }));

const site = rules.find((rule) => rule.path === "/*")?.headers["content-security-policy"];
if (!site) throw new Error("no site-wide Content-Security-Policy in public/_headers");

/** Last matching rule wins, including headers appended by preview builds. */
const headersFor = (path) => Object.assign({}, ...rules
  .filter((rule) => rule.path.endsWith("/*")
    ? path.startsWith(rule.path.slice(0, -1)) : path === rule.path)
  .map((rule) => rule.headers));

const realDist = realpathSync(dist);
const safeFile = (file) => {
  if (!existsSync(file)) return false;
  const real = realpathSync(file);
  return (real === realDist || real.startsWith(realDist + sep)) && statSync(file).isFile();
};

const TYPES = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".txt": "text/plain",
  ".xml": "application/xml", ".md": "text/markdown", ".woff": "font/woff", ".woff2": "font/woff2",
};

const server = createServer((request, response) => {
  const [rawPath, ...query] = (request.url ?? "/").split("?");
  let path;
  try {
    path = decodeURIComponent(rawPath);
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("\0") ||
        path.split("/").some((part) => part === ".." || part === ".")) throw new Error();
  } catch {
    response.writeHead(400).end();
    return;
  }
  const direct = resolve(dist, `.${path}`);
  if (direct !== dist && !direct.startsWith(dist + sep)) {
    response.writeHead(400).end();
    return;
  }
  let file = direct;
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/") && existsSync(join(file, "index.html"))) {
      response.writeHead(301, { location: `${rawPath}/${query.length ? `?${query.join("?")}` : ""}` }).end();
      return;
    }
    file = join(file, "index.html");
  }

  const found = !["/404.html", "/de/404.html"].includes(path) && safeFile(file);
  if (!found) {
    file = join(dist, path.startsWith("/de/") ? "de/404.html" : "404.html");
    if (!safeFile(file)) file = join(dist, "404.html");
    if (!safeFile(file)) {
      response.writeHead(404, { "x-robots-tag": "noindex" }).end("Not found");
      return;
    }
  }

  response.writeHead(found ? 200 : 404, {
    "content-type": `${TYPES[extname(file)] ?? "application/octet-stream"}; charset=utf-8`,
    ...headersFor(path),
    ...(!found && { "x-robots-tag": "noindex" }),
  });
  response.end(readFileSync(file));
}).listen(port, "127.0.0.1", () => {
  console.log(`${dist} on http://127.0.0.1:${server.address().port} under the built CSP`);
  for (const rule of rules.filter((rule) => rule.headers["content-security-policy"]))
    console.log(`${rule.path}\n  ${rule.headers["content-security-policy"]}`);
});
