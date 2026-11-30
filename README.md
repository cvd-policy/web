# CVD Policy Format — library, CLI and website

An open format for publishing a machine-readable statement about reportable
assets, testing rules, reporting preferences and disclosure coordination. It
does not prove ownership or grant legal authorization. Version 1 is an experimental
implementation of
`draft-behring-cvd-policy-01` (local, unpublished revision; see the vendored
[V1 specification](site/vendor/spec/v1/SPEC.md)).
Its proposed `CVD-Policy` field and `application/cvd-policy+json` media type may
change before standardization.

V1 discovery starts at `/.well-known/security.txt`; exactly one `CVD-Policy`
field names the exact policy URI. That field alone is not authority: assessment
also requires valid `Contact`, exactly one future `Expires`, valid HTTPS
retrieval and redirects, and `Canonical` consistency when applicable. There is
no standard default path for the JSON document.

**Funding:** This site is run by Skalvar Technologies UG (haftungsbeschränkt) in
Wismar, Germany, which earns its money developing IT security software. The
format, the library and this site work without our products and without us.

## Layout

```text
packages/core/     @cvd-policy/core — validation, generation, evaluation, reports
packages/cli/      @cvd-policy/cli — command line tool
site/              cvd-policy.eu — Vite + Svelte 5 + SCSS, static build
site/vendor/spec/  V1 site text plus frozen legacy 0.x artefacts
```

The specification lives in its own repository, **cvd-policy/spec**, under CC0:
it has to be quotable and versionable without depending on a website staying
online, and without inheriting this repository's licence.

A native Rust implementation of V1 lives in
[**cvd-policy/cvd-policy-rs**](https://github.com/cvd-policy/cvd-policy-rs) and
is published as [`cvd-policy`](https://crates.io/crates/cvd-policy) on
crates.io. It parses, validates and evaluates policies and assesses
security.txt evidence and CSAF declarations, with no network access of its own.

## Getting started

```bash
npm install
npm test              # library, command line tool and site
npm run site:dev      # http://localhost:5173
npm run build         # build Core first, then static site in site/dist
npm run preview -w site
```

The site prerenders Svelte HTML using Vite. Nine English routes and their German
counterparts have individual metadata; each language also has a 404 page.
Generator, Validator and Explain mount interactive code in the browser.
The route manifest drives page paths and the sitemap, but adding a route also
requires its page and navigation integration. See [site SEO and operations](docs/site-seo.md)
for the route matrix, local checks, deployment caveats and post-deploy work.

## Working with the specification

The site supports V1 generation and local validation and retains published 0.x
documents as explicitly marked legacy input. The library embeds every schema so
it never needs the network. Those artefacts are **copied into this repository
and committed**, so builds and runtime validation do not require a specification
checkout.

Every published format version is kept: `0.1` and `0.2` are compiled separately,
and a document is validated against the version it declares. A released version
never changes, so an old file keeps being judged by the rules it was written
for. The report profile `report-0.1` is embedded the same way.

```bash
git clone https://github.com/cvd-policy/spec ../cvd-policy-spec
CVD_SPEC_DIR="$(realpath ../cvd-policy-spec)" npm run sync:spec
CVD_SPEC_DIR="$(realpath ../cvd-policy-spec)" npm run sync:spec:check
```

Set `CVD_SPEC_DIR` if the specification sits elsewhere. `site/vendor/spec/v1/`
contains the V1 documents and examples rendered by the site;
`site/vendor/spec/` retains the legacy material. The isolated Core V1 schema and
corpus are separately vendored under `packages/core/vendor/spec-v1/` with the
exact source commit and run without a neighboring checkout.

The shared CSAF helper artifacts are canonical in the Spec checkout at
`extensions/csaf-vulnerability-report-v1/`:
`csaf-policy-extension.schema.json`, `csaf-policy-contract.json` and
`csaf-policy-cases.json`. Sync copies them to
`site/vendor/spec/v1/extensions/csaf-vulnerability-report-v1/` and
`packages/core/vendor/spec-v1/extensions/csaf-vulnerability-report-v1/`.
The schema checks structure and URI syntax; semantic checks enforce URI
uniqueness, contact-channel references, supported specifications and assessment
precedence. RFC 3986 absolute-URI syntax excludes a literal fragment. The AJV
URI-format check has an empty-path limitation, handled separately by the CSAF
assessment; see the vendored [V1 specification](site/vendor/spec/v1/SPEC.md).

Local verification used `CVD_SPEC_DIR=/home/undef/Projects/skalvar/cvd/cvd_policy/spec` explicitly for synchronization, tests and build; sync reported up to date, not skipped. The
Web tests passed (268 Core, 22 CLI and 49 site tests), as did the site
dictionary/Svelte/type checks and production build. Browser review covered the
four capability states, invalid Core input, contact-channel editing and blocked
exports, plus JSON/HTML/ZIP downloads. Browser resources stayed on `127.0.0.1`;
no specification or extension fetch was observed. The Spec gates, including
five examples and 85 requirements, also passed. These are local verification
results, not a release or independent interoperability claim.

## V1 library flow

```typescript
import {
  assessSecurityTxtAuthority,
  evaluatePolicy,
  parsePolicyText,
} from "@cvd-policy/core/v1";

const parsed = parsePolicyText(policyText, { now });
const authority = assessSecurityTxtAuthority(securityTxtText, securityTxtRetrieval);
if (!parsed.policy) throw new Error("invalid policy");
const decision = evaluatePolicy(parsed.policy, {
  activity: "automated_scanning",
  target: "https://api.example.com/",
  policyRetrieval,
}, authority.established ? authority.evidence : null);
```

For existing validation and permission issues, use stable codes and JSON
Pointers for program logic; their messages are translation keys for the UI.
New CSAF capability issues also have stable codes and paths, but include
human-readable English messages. See
[packages/core/README.md](packages/core/README.md).

### Declared CSAF report capability

The isolated V1 API can assess a policy's declaration of channels for CSAF 2.1
CSD04 Profile 9 (`csaf_vulnerability_report`). Capability assessment is separate
from core policy validity and permission evaluation. It reports whether a
declaration is absent, invalid, unsupported or advertised; it does not validate
a CSAF report or verify that a host can process one. The host-specific assessment
also requires current, valid policy and security.txt data together with valid
authority and retrieval evidence. It does not require a testing permission.

The declaration adds no submission endpoint or transport behavior. No tool sends
a report, and a contact URL is not an HTTP POST endpoint. See the Core README for
the API and its exact result contract.

From `0.6.0`, the CLI reports CSAF capability. `validate` keeps its Core result
and exit status unchanged for invalid or unsupported noncritical CSAF metadata,
while reporting capability separately. `check` reports a host declaration as
usable only when its current policy, security.txt, authority and retrieval gates
pass. Both use the four literal states `not-advertised`, `invalid`,
`unsupported` and `advertised`. No new machine-readable CLI output is specified.
`0.5.0-rc.1` does not include this behavior.

The package-root `validate`, `generate`, `evaluate`, `validateReport` and
`explain` APIs remain the Legacy 0.x interface. `report-0.1` is not a V1 report
transport.

On the command line:

```bash
npx @cvd-policy/cli@0.6.0 validate cvd-policy.json
npx @cvd-policy/cli@0.6.0 check example.com
npx @cvd-policy/cli@0.6.0 validate old-cvd.json --legacy
```

## Two rules that outrank convenience

**V1 authority comes from exact discovery.** The target host must publish its
own `/.well-known/security.txt`, and exactly one `CVD-Policy` field identifies
the policy URI. The policy's storage host and parent/subdomain relationships do
not transfer authority. Anyone can list someone else's domain in a policy; that
is a claim, never permission.

**No tool submits a report on its own.** A report carries the details of an
unfixed vulnerability. V1 intentionally defines no report transport or intake
API; deciding where and whether to send a report remains a human action.

## Principles

These take precedence over any feature decision.

1. **Everything runs in the browser.** No backend, no API, no database. A policy
   entered into the site never leaves the device.
2. **No tracking.** No analytics, no cookies, no external fonts, no CDN scripts,
   and therefore no consent banner.
3. **No lead capture.** No forms, no email prompts. Contact details are plain
   text.
4. **The format works without the operator.** Every output the site produces can
   be made without any reference to a provider. "Enter your own address" ranks
   equally with every other option.
5. **Funding is disclosed.** One sentence, identical in this README, in the site
   footer and in the imprint.

## Licences

- `spec/` — CC0-1.0. Copy it, host it, change it.
- Everything else — Apache-2.0.
- Name and trademarks: see [TRADEMARK.md](TRADEMARK.md).

## Status

Format versions 0.1 and 0.2 remain published and valid for legacy documents.
Version 1 is the current experimental generator and discovery implementation of
`draft-behring-cvd-policy-01` (local and unpublished; see
[the vendored V1 specification](site/vendor/spec/v1/SPEC.md)), including a
separate assessment of declared CSAF report capability. This revision has not
been submitted to the IETF; package `0.6.0` implements it as it stands.

Packages are versioned independently of the format. They tracked it up to
`0.2.0`, and no longer do: `@cvd-policy/core` and `@cvd-policy/cli` are at
`0.6.0` while the V1 document format says `cvd_policy: 1`. A package version says what changed in
the package; `cvd_policy` inside a document says which rules the document was
written for. Reading either as the other will mislead.

The proposed `CVD-Policy` field and media type are not registered with IANA.
