<script lang="ts">
  import CodeBlock from "../components/CodeBlock.svelte";
  import ProjectStatus from "../components/ProjectStatus.svelte";
  import { useLocale } from "../lib/i18n.svelte.js";
  import { routePath } from "../lib/routes.js";
  import example from "../../vendor/spec/v1/examples/minimal-report-only.json";
  const { lang } = useLocale();
  const json = JSON.stringify(example, null, 2);
</script>

<section class="hero stack">
    {#if lang === 'de'}
      <h1>CVD Policy: maschinenlesbare Regeln für CVD</h1>
      <p class="prose">Beschreiben Sie, welche Schwachstellenmeldungen Ihre Organisation entgegennimmt, wie man sie einreicht und welche Regeln für Tests gelten.</p>
    {:else}
      <h1>CVD Policy: machine-readable vulnerability disclosure policies</h1>
      <p class="prose">Describe which vulnerability reports your organization accepts, how to submit them and what rules apply to testing.</p>
    {/if}
    <div class="row actions-primary">
      <a class="btn btn-primary" href={routePath('generate', lang)}>{lang === 'de' ? 'Policy erstellen' : 'Create a policy'}</a>
      <a href={routePath('validate', lang)}>{lang === 'de' ? 'Policy prüfen' : 'Validate a policy'}</a>
      <a href={routePath('spec', lang)}>{lang === 'de' ? 'Spezifikation' : 'Specification'}</a>
    </div>
    <ProjectStatus />
</section>
<div class="stack prose">
  <section>
    <h2>{lang === 'de' ? 'Was ist CVD?' : 'What is CVD?'}</h2>
    {#if lang === 'de'}
      <p>Coordinated Vulnerability Disclosure (CVD) ist die koordinierte Meldung und Behebung von Schwachstellen zwischen meldenden Personen und verantwortlichen Organisationen. Eine Policy beschreibt, welche Meldungen willkommen sind und welche Regeln für Tests gelten.</p>
      <p>Das JSON-Format ergänzt menschenlesbare Richtlinien und <code>security.txt</code>. Über <code>security.txt</code> werden Kontakt und Policy auffindbar. Die Policy beschreibt den Meldeumfang, die Testregeln und die Meldepräferenzen. Das Format richtet sich an Betreiber, Sicherheitsforschende und Entwickler von Werkzeugen.</p>
      <p>Eine Policy belegt weder Eigentum noch eine rechtliche Erlaubnis oder einen Safe Harbor. Meldeumfang ist keine Testerlaubnis.</p>
    {:else}
      <p>Coordinated Vulnerability Disclosure (CVD) is the coordinated reporting and remediation of vulnerabilities between reporters and responsible organizations. A policy describes which reports are welcome and what testing rules apply.</p>
      <p>The JSON format complements human-readable policies and <code>security.txt</code>: the latter makes contact and policy information discoverable, while this format structures scope, testing rules and reporting preferences. It is for operators, security researchers and tool developers.</p>
      <p>A policy proves neither ownership nor legal authorization or safe harbor. Reporting scope is not permission to test.</p>
    {/if}
  </section>
  <section>
    <h2>{lang === 'de' ? 'Ihr nächster Schritt' : 'Choose your path'}</h2>
    <ul>
      <li><a href={routePath('guide', lang)}>{lang === 'de' ? 'Verstehen: Einstieg und Veröffentlichung' : 'Understand: getting started and publication'}</a></li>
      <li><a href={routePath('generate', lang)}>{lang === 'de' ? 'Erstellen' : 'Create'}</a> · <a href={routePath('validate', lang)}>{lang === 'de' ? 'Prüfen' : 'Check'}</a></li>
      <li><a href={routePath('tools', lang)}>{lang === 'de' ? 'Implementieren: Bibliotheken und Werkzeuge' : 'Implement: libraries and tools'}</a></li>
    </ul>
  </section>
  <section>
    <h2>{lang === 'de' ? 'Ein Beispiel' : 'An example'}</h2>
    <p>{lang === 'de' ? 'Diese vollständige Beispiel-Policy nimmt Meldungen entgegen, erlaubt aber keine aktiven Tests.' : 'This complete example accepts reports but does not permit active testing.'} <a href="/examples/v1/minimal-report-only.json" download>{lang === 'de' ? 'JSON herunterladen' : 'Download JSON'}</a></p>
    <CodeBlock code={json} title="cvd-policy.json" copyable={false} />
  </section>
</div>
