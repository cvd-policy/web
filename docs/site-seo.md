# Site SEO and operations

This describes the repository build, not a claim that it is deployed. The
production origin is fixed at `https://cvd-policy.eu` in
[`site/src/lib/routes.ts`](../site/src/lib/routes.ts); changing a deployment
hostname does not change canonical URLs.

## Build and route architecture

Use Node 22 (the Netlify build version) and install the workspace dependencies:

```bash
npm ci
npm run build
npm run preview -w site
# Alternatively, for development:
npm run site:dev
```

`npm run build` builds Core before the site, whose imports need Core's `dist/`.
The site build writes `site/dist`; `npm run site:build` alone assumes Core is
already built. Development runs on `http://localhost:5173`. The preview serves
the built output with the project's header and redirect emulation; it is not
the Netlify edge. Development prerenders HTML on request and marks it noindex.

[`routes.ts`](../site/src/lib/routes.ts) is the route and localized metadata
manifest. [`prerender.ts`](../site/src/prerender.ts) renders Svelte on the
server at build time via Vite, producing HTML and a sitemap. The pages have
server-rendered content; only Generator, Validator and Explain load the
browser entry and mount the interactive tool. Adding a route requires connecting
the page in the app as well as adding it to the manifest, translations and
navigation where appropriate; check the generated output and tests.

### Route matrix

| Page | English | German |
| --- | --- | --- |
| Home | `/` | `/de/` |
| Getting started | `/getting-started/` | `/de/getting-started/` |
| Specification | `/spec/` | `/de/spec/` |
| Tools | `/tools/` | `/de/tools/` |
| Generator | `/generate/` | `/de/generate/` |
| Validator | `/validate/` | `/de/validate/` |
| Legacy Explain | `/explain/` | `/de/explain/` |
| FAQ | `/faq/` | `/de/faq/` |
| Imprint | `/imprint/` | `/de/imprint/` |
| Not found | `/404.html` | `/de/404.html` |

The nine indexable pairs use trailing slashes. Production Netlify Pretty URLs
is configured to normalize directory URLs; slash-only redirects are not in
[`_redirects`](../site/public/_redirects). The 404 rules return a 404 for
unknown paths, selecting German under `/de/`, and force 404 for the two
explicit error files. Error pages are noindex and excluded from the sitemap.
Existing English addresses without a slash remain permanent redirects to
their directory form (for example `/spec` → `/spec/`). Caddy uses 308;
the local preview uses 301. A redirect location without a fragment preserves
the browser's fragment, including existing `/explain` links. The guide and the
German URLs are new; there is no extra `/en/` URL set.
Local preview and dev routing are useful checks, not proof of live edge behavior.

## Indexing, language and privacy

Indexable pages have route-specific title and description, self-canonical
production URLs, reciprocal English and German `hreflang` links and `x-default`
to English. Open Graph, social image and WebSite/WebPage structured data are
generated in [`head.ts`](../site/src/lib/head.ts). The built sitemap lists the
18 indexable URLs and alternates; static [`robots.txt`](../site/public/robots.txt)
allows crawling and points to the production sitemap. `lastmod` is deliberately
omitted: a build timestamp is not evidence that page content changed.

The language switch is a normal link to the matching language route, not
automatic locale detection or a stored preference. On a 404 it links to the
chosen language's home page. Navigating to another page reloads the page;
unsaved interactive tool input is not transferred. After interaction, a tool
prompts before a normal language-switch navigation; browser unload protection
also applies. Save work before switching. Browser tools process their input
locally; this is not a claim that the hosting provider receives no ordinary
HTTP request data.

JSON, HTML and ZIP export contents are unchanged by this rollout. In
particular, the existing generated HTML footer retains a historical sentence
about the then-unpublished draft. Use the specification page or IETF
Datatracker for current status. Revising the exported text is separate from
this website change.

Deploy previews and branch deploys use `SITE_NOINDEX=1 npm run build` in
[`netlify.toml`](../netlify.toml). This emits both a robots noindex meta tag
and a site-wide `X-Robots-Tag: noindex` header while retaining **production**
canonicals. Do not block preview crawling in robots.txt if relying on crawlers
to see noindex. Check the actual response headers as well as HTML: local files
cannot prove the host applied them.

## Checks before release

For a reproducible spec drift check, use an absolute `CVD_SPEC_DIR` pointing to
the intended specification checkout at commit
`955f01c67391c832c970661329c7da5fdbf011af`. Verify the checkout's commit and
working tree before use; do not reset or modify it merely to run these checks.
The sync check exits successfully but **skips** drift detection when the
specification is absent, so confirm its output says the copies are up to date.

```bash
export CVD_SPEC_DIR=/absolute/path/to/spec
git -C "$CVD_SPEC_DIR" rev-parse HEAD
git -C "$CVD_SPEC_DIR" status --short
npm run sync:spec:check
npm test
npm run check -w site
npm run build
npm run preview -w site
```

In another terminal, inspect representative responses from the preview address
printed by the server (replace the port if needed):

```bash
curl -i http://localhost:5199/getting-started/
curl -i http://localhost:5199/de/getting-started/
curl -i http://localhost:5199/not-a-page/
curl -i http://localhost:5199/de/not-a-page/
curl -s http://localhost:5199/sitemap.xml
curl -s http://localhost:5199/robots.txt
```

Check both languages and all routes for status, content, canonical, alternate
links and trailing-slash behavior; verify unknown paths and explicit 404s
return 404. Check sitemap entries against the route matrix. Test navigation,
language links and interactive tools in a browser, including with JavaScript
disabled for the static content. To test preview indexing separately, build
with `SITE_NOINDEX=1 npm run build`, restart preview and inspect both the HTML
robots meta tag and HTTP `X-Robots-Tag`. Rebuild normally afterwards if the
local output is needed as a production build.

### Rollout lab baseline (30 November 2026)

Compared `0d7ad38` with the initial rollout commit `cc5c636`, before the
tool layout follow-up. Used Node 22.23.5 builds, Chromium 158, localhost,
the same production CSP, no throttling and a cold browser context. One load per
page and viewport; collected after three seconds. Asset sizes are the bytes
actually loaded, before compression and gzip-compressed locally (not wire
bytes). CLS here is the sum of observed shifts without recent input.

| Page | JS bytes raw / gzip, before → after | CSS bytes raw / gzip, before → after | Desktop LCP | 390 px LCP | Desktop CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 442,280 / 113,873 → 0 / 0 | 16,119 / 4,017 → 16,108 / 4,091 | 100 → 60 ms | 72 → 44 ms | 0 → 0 |
| Spec | 515,545 / 137,256 → 0 / 0 | 16,119 / 4,017 → 16,108 / 4,091 | 76 → 68 ms | 72 → 80 ms | 0.21 → 0 |
| Generator | 442,280 / 113,873 → 387,183 / 98,757 | 16,119 / 4,017 → 16,257 / 4,204 | 120 → 48 ms | 100 → 44 ms | 0 → 0 |
| Validator | 442,280 / 113,873 → 328,823 / 80,044 | 16,119 / 4,017 → 16,108 / 4,091 | 84 → 48 ms | 80 → 44 ms | 0 → 0 |

Mobile CLS was 0 before and after on all four routes. These are not field
results; no CrUX, field INP or Lighthouse/TBT measurement is available from
this run. Follow the 75th-percentile field targets once sufficient data exists:
LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1.

## After deployment: operator checklist

Only an authorized operator should deploy or change external settings. After a
deployment, inspect production and a deploy preview separately with HTTP and a
browser: redirects and final status, canonical and alternates, 404 status,
robots, sitemap, noindex headers/meta on preview, and language/tool behavior.
Confirm the live site matches the intended release before submitting anything.
No results or deployment are implied by this checklist.

The live site has been observed with a Netlify-injected HUD carrying
`data-account-tier=free`; repository HTML alone cannot establish whether it is
present or absent on a future deploy. In Netlify, inspect **project
configuration → General → Powered by Netlify badge**. Toggle off and save
at release. Netlify documents that no redeploy is needed. The setting may be
locked on Free; the operator must decide whether to change plans rather than
hide the badge with CSS. The Preview Drawer is separate: **Developer
settings → Continuous deployment → Collaboration tools → Configure**. If also
unwanted on previews, disable the relevant deploy types there. In a fresh live
browser, verify the HTML and Network panel no longer show
`/.netlify/scripts/hud?variant=public`. Never relax the CSP to hide the badge.

1. **Verify ownership.** Use the existing `cvd-policy.eu` property in
   [Google Search Console](https://search.google.com/search-console/) if
   available. Otherwise add a Domain property and publish the DNS TXT value
   supplied by Google. In [Bing Webmaster Tools](https://www.bing.com/webmasters/)
   use the existing site, import the verified Search Console property, or use
   Bing's own verification instructions. Do not add placeholder tokens.
2. **Submit and inspect.** Submit `https://cvd-policy.eu/sitemap.xml` to both
   services, not any preview URL. Inspect `/`, `/de/`, `/spec/`, `/de/spec/`
   and both guide pages in the URL Inspection tools. Check final HTTP status,
   crawl allowed, index permission and declared vs selected canonical when
   reported. Request indexing for key URLs if appropriate; resubmission is
   not a ranking or indexing guarantee. Watch crawl and index coverage over
   time, including unexpected 404s and redirect chains.
3. **Check generative search controls.** Review the current Google guidance
   and any settings available to the verified property. Check robots,
   `X-Robots-Tag`, meta robots and snippet rules together with any CDN/WAF
   rules. Keep the search and training decisions separate: OAI-SearchBot
   concerns ChatGPT Search, GPTBot concerns potential training use. This
   rollout does not change the existing robots policy. If a genuine WAF
   block is found, confirm crawler identity using the provider's current
   published network information before considering a specific exception.
4. **Measure actual visibility.** In Search Console and Bing performance
   reports, compare impressions, clicks and average position for `cvd-policy`,
   `cvd policy` and relevant queries such as `coordinated vulnerability
   disclosure policy` or `security.txt CVD-Policy`. Segment by landing page,
   language URLs and country where data supports it. Use any available
   generative-search reports and Bing AI citation reporting as supplementary
   evidence. Lighthouse is a lab tool; neither its score nor a single `site:`
   query proves crawling, indexing, ranking, or field Core Web Vitals.
5. **Align project links separately.** Recommend linking to the canonical
   project website from the spec, web and Rust repos, npm/crates profiles and
   owner-controlled project pages where relevant. Changes outside this repo
   are a separate task. No automated outreach or bought links.

### References

- [Google: build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
  and [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions).
- [Google: robots meta tag and X-Robots-Tag](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag).
- [Google: generative search optimization](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
  and [generative AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls).
- [OpenAI: crawler roles and published networks](https://developers.openai.com/api/docs/bots).
- [Netlify: production badge](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/)
  and [Preview Drawer](https://docs.netlify.com/deploy/review-deploys/netlify-drawer-for-feedback/overview/).
- [Netlify: trailing-slash redirect options](https://docs.netlify.com/manage/routing/redirects/redirect-options/#trailing-slash).
