<script lang="ts">
  import CodeBlock from "../components/CodeBlock.svelte";
  import ProjectStatus from "../components/ProjectStatus.svelte";
  import { legacyExamples, v1Examples } from "../lib/examples.js";
  import { useLocale } from "../lib/i18n.svelte.js";
  import { routePath } from "../lib/routes.js";
  const { lang, t } = useLocale();

  const cli = `npx @cvd-policy/cli@0.6.0 validate cvd-policy.json
npx @cvd-policy/cli@0.6.0 check example.com`;

  const securityTxtApi = `import { generatePolicy, mergeSecurityTxt, securityTxt } from "@cvd-policy/core/v1";

const doc = generatePolicy(input);
const policyUri = "https://example.com/cvd-policy.json";
const fresh = securityTxt(doc, {
  policyUri,
  securityTxtUri: "https://example.com/.well-known/security.txt",
  humanPolicyUris: ["https://example.com/security/cvd-policy.html"],
});
const merged = mergeSecurityTxt(existing, policyUri); // throws for clearsigned input`;
</script>

<div class="stack prose">
  <div>
    <h1>{lang === "de" ? "Werkzeuge und Implementierungen" : "Tools and implementations"}</h1>
    <p class="lead">{t("tools.lead")}</p>
    <ProjectStatus />
    <p>{lang === "de" ? "Die Dokumentrevision -01 ist nicht die JSON-Formatversion cvd_policy = 1. Die Bibliotheken und die CLI haben eigene Versionsnummern." : "Document revision -01 is not the JSON format version cvd_policy = 1. The libraries and CLI have their own version numbers."}</p>
  </div>
  <section>
    <h2>{lang === "de" ? "Im Browser" : "In the browser"}</h2>
    <p>{lang === "de" ? "Der Generator bereitet Dateien zur Veröffentlichung vor. Der Validator prüft eine vorhandene Datei lokal. Beide senden keine Eingaben." : "The generator prepares files for publication. The validator checks an existing file locally. Neither sends your inputs."}</p>
    <p class="row">
      <a href={routePath("generate", lang)}>{t("nav.generate")}</a>
      <a href={routePath("validate", lang)}>{t("nav.validate")}</a>
      <a href={routePath("explain", lang)}>{t("nav.explain")}</a>
    </p>
  </section>
  <section>
    <h2>TypeScript / CLI</h2>
    <p><a href="https://www.npmjs.com/package/@cvd-policy/core">@cvd-policy/core 0.6.0</a>: {lang === "de" ? "Version 1 ist über den Export @cvd-policy/core/v1 verfügbar. Der Hauptexport bleibt für 0.1 und 0.2 erhalten." : "Version 1 is available from @cvd-policy/core/v1. The package root still supports 0.1 and 0.2."}</p>
    <CodeBlock code="npm install @cvd-policy/core@0.6.0" />
    <p><a href="https://www.npmjs.com/package/@cvd-policy/cli">@cvd-policy/cli 0.6.0</a>: {lang === "de" ? "Prüfen Sie eine lokale Datei mit validate oder eine Veröffentlichung mit check, zum Beispiel in Ihrer CI." : "Run validate for a local file or check for a deployment, for example in CI."}</p>
    <CodeBlock code={cli} />
    <details>
      <summary>{t("tools.securitytxt")}</summary>
      <p>{t("tools.securitytxt_body")}</p>
      <CodeBlock code={securityTxtApi} />
      <p>{t("tools.securitytxt_signed")}</p>
    </details>
  </section>
  <section>
    <h2>Rust</h2>
    <p><a href="https://crates.io/crates/cvd-policy">cvd-policy 0.1.1</a>: {lang === "de" ? "Eine Bibliothek, kein Kommandozeilenprogramm. Sie benötigt Rust 1.88 oder neuer und ruft keine Daten selbst aus dem Netzwerk ab." : "A library, not a command-line tool. It requires Rust 1.88 or later and does not fetch data from the network."} <a href="https://github.com/cvd-policy/cvd-policy-rs">{lang === "de" ? "Quellcode und Beispiel" : "Source and usage example"}</a></p>
    <CodeBlock code="cargo add cvd-policy@0.1.1" />
    <p>{lang === "de" ? "Die Rust- und TypeScript-Implementierungen unterscheiden sich bei der numerischen Präzision. Prüfen Sie für Ihre Integration die relevanten Fälle; die Bibliotheken sind nicht vollständig austauschbar." : "The Rust and TypeScript implementations differ in numeric precision. Test the cases relevant to your integration; the libraries are not fully interchangeable."}</p>
  </section>
  <section>
    <h2>{lang === "de" ? "Schemas und Beispiele" : "Schemas and examples"}</h2>
    <p><a href="/schema/cvd-policy-1.schema.json">{lang === "de" ? "JSON-Schema für Version 1" : "Version 1 JSON schema"}</a> · <a href={routePath("spec", lang) + "#legacy"}>{lang === "de" ? "Ältere Schemas" : "Legacy schemas"}</a> · <a href="https://github.com/cvd-policy/spec/tree/main/tests/v1">{lang === "de" ? "V1-Testkorpus" : "V1 conformance corpus"}</a></p>
    <h3>{t("tools.examples")}</h3>
    <ul>
      {#each v1Examples as example (example.name)}
        <li><a href={`/examples/v1/${example.name}`}>{example.name}</a></li>
      {/each}
    </ul>
    <details>
      <summary>{t("tools.legacy_examples")}</summary>
      <ul>
        {#each legacyExamples as example (example.name)}
          <li><a href={`/examples/${example.name}`}>{example.name}</a></li>
        {/each}
      </ul>
    </details>
  </section>
  <section>
    <h2>{lang === "de" ? "Projekt und Mitwirkung" : "Project and contribution"}</h2>
    <p>{lang === "de" ? "Ben Luca Behring und Marco Berg haben den Internet-Draft verfasst. Skalvar Technologies UG (haftungsbeschränkt) betreibt die Website. Das offene Format und die Werkzeuge lassen sich unabhängig von Produkten des Betreibers nutzen." : "Ben Luca Behring and Marco Berg authored the Internet-Draft. Skalvar Technologies UG (haftungsbeschränkt) operates the website. The open format and tools can be used independently of the operator’s products."} <a href={routePath("imprint", lang)}>{t("nav.imprint")}</a></p>
    <p>{lang === "de" ? "Die Implementierungsreferenz steht unter CC0-1.0, Website und Implementierungen unter Apache-2.0. Fachliche Rückmeldungen und Beiträge sind in den Repositories willkommen:" : "The implementation reference is CC0-1.0; the website and implementations are Apache-2.0. Technical feedback and contributions are welcome in the repositories:"} <a href="https://github.com/cvd-policy/spec">Spec</a>, <a href="https://github.com/cvd-policy/web">Web / TypeScript</a>, <a href="https://github.com/cvd-policy/cvd-policy-rs">Rust</a>.</p>
  </section>
</div>
