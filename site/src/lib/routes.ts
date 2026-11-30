export const ORIGIN = "https://cvd-policy.eu";
export const LANGS = ["en", "de"] as const;
export type Lang = (typeof LANGS)[number];
type Copy = readonly [title: string, description: string];
type Route = { slug: string; index: boolean; en: Copy; de: Copy };

export const ROUTES = {
  home: { slug: "", index: true,
    en: ["CVD Policy: machine-readable vulnerability disclosure policies", "An open JSON format for coordinated vulnerability disclosure. Describe reporting scope, testing rules and contact channels. Create, validate or implement a policy."],
    de: ["CVD Policy: maschinenlesbare Regeln für Coordinated Vulnerability Disclosure", "Ein offenes JSON-Format für die koordinierte Offenlegung von Schwachstellen. Beschreiben Sie Meldeumfang, Testregeln und Kontaktwege."] },
  guide: { slug: "getting-started/", index: true,
    en: ["Getting started with CVD Policy", "Create a JSON policy, publish it over HTTPS, advertise it via security.txt and check deployment with the CLI. Includes a CSAF reporting example."],
    de: ["Einstieg in CVD Policy", "Erstellen Sie eine JSON-Policy, veröffentlichen Sie sie per HTTPS, kündigen Sie sie über security.txt an und prüfen Sie die Einrichtung mit der CLI."] },
  spec: { slug: "spec/", index: true,
    en: ["CVD Policy specification and IETF draft", "Read the version 1 implementation reference with linked sections, the public IETF Internet-Draft, the JSON schema and frozen legacy versions."],
    de: ["CVD Policy: Spezifikation und IETF-Entwurf", "Lesen Sie die deutsche Übersetzung der Implementierungsreferenz für Version 1, den öffentlichen IETF-Entwurf und das JSON-Schema."] },
  tools: { slug: "tools/", index: true,
    en: ["CVD Policy tools and implementations", "Find browser tools, the TypeScript library and CLI, the Rust implementation, JSON schemas and test examples for the CVD Policy format."],
    de: ["Werkzeuge und Implementierungen für CVD Policy", "Finden Sie Browserwerkzeuge, die TypeScript-Bibliothek und CLI, die Rust-Implementierung sowie JSON-Schemas und Testbeispiele."] },
  generate: { slug: "generate/", index: true,
    en: ["CVD Policy generator", "Build every version 1 field in a guided editor or edit JSON directly. Prepare your policy, human-readable HTML and security.txt locally in your browser."],
    de: ["CVD Policy erstellen", "Erstellen Sie eine Policy der Version 1 im geführten Editor oder direkt als JSON. Bereiten Sie Policy, HTML und security.txt lokal im Browser vor."] },
  validate: { slug: "validate/", index: true,
    en: ["CVD Policy validator", "Paste or open a JSON policy to check its structure and semantics locally. Review errors and CSAF declarations without uploading the file."],
    de: ["CVD Policy prüfen", "Fügen Sie eine JSON-Policy ein oder öffnen Sie eine Datei. Prüfen Sie Struktur, Semantik und CSAF-Deklaration lokal im Browser, ohne Upload."] },
  explain: { slug: "explain/", index: true,
    en: ["Legacy CVD Policy explainer", "Turn a legacy CVD Policy 0.1 or 0.2 JSON document into a readable summary in your browser. For version 1, use the validator."],
    de: ["Ältere CVD-Policy-Dokumente erklären", "Lesen Sie eine verständliche Zusammenfassung einer JSON-Policy der Version 0.1 oder 0.2. Für Version 1 steht der Validator bereit."] },
  faq: { slug: "faq/", index: true,
    en: ["CVD Policy FAQ", "Answers about coordinated vulnerability disclosure, the relationship to security.txt and CSAF, local validation, privacy and the IETF draft status."],
    de: ["Häufige Fragen zu CVD Policy", "Antworten zu koordinierter Offenlegung von Schwachstellen, security.txt, CSAF, lokaler Validierung, Datenschutz und IETF-Status."] },
  imprint: { slug: "imprint/", index: true,
    en: ["CVD Policy legal notice", "Contact and legal information for Skalvar Technologies UG (haftungsbeschränkt), the operator of the CVD Policy project website."],
    de: ["Impressum von CVD Policy", "Kontaktdaten und rechtliche Angaben zur Skalvar Technologies UG (haftungsbeschränkt), der Betreiberin der Projektwebsite von CVD Policy."] },
  notFound: { slug: "404.html", index: false,
    en: ["Page not found | CVD Policy", "This address does not point to a page on the CVD Policy website."],
    de: ["Seite nicht gefunden | CVD Policy", "Unter dieser Adresse gibt es keine Seite auf der Website von CVD Policy."] },
} as const satisfies Record<string, Route>;

export type RouteId = keyof typeof ROUTES;
export const ROUTE_IDS = Object.keys(ROUTES) as RouteId[];
export const NAV = ["guide", "spec", "tools", "generate", "validate", "faq"] as const satisfies readonly RouteId[];
export type Tool = "generate" | "validate" | "explain";

export function isTool(id: string | undefined): id is Tool {
  return id === "generate" || id === "validate" || id === "explain";
}

export function routePath(id: RouteId, lang: Lang): string {
  return `${lang === "de" ? "/de/" : "/"}${ROUTES[id].slug}`;
}

export function routeUrl(id: RouteId, lang: Lang): string {
  return ORIGIN + routePath(id, lang);
}
