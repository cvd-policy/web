<script lang="ts">
  import ProjectStatus from "../components/ProjectStatus.svelte";
  import { useLocale } from "../lib/i18n.svelte.js";
  import { DRAFT } from "../lib/project.js";
  import { routePath } from "../lib/routes.js";
  import { renderSpec } from "../lib/spec.js";
  const { lang, t } = useLocale();
  const { html, sections } = renderSpec(lang);
</script>

<div class="stack">
  <div class="prose stack">
    <h1>{lang === "de" ? "CVD Policy: Spezifikation und IETF-Entwurf" : "CVD Policy specification and IETF draft"}</h1>
    <ProjectStatus />
    <p><a href={DRAFT.tracker}>IETF Datatracker</a> · <a href={DRAFT.xml}>{lang === "de" ? "Veröffentlichte Revision als XML" : "Published revision as XML"}</a></p>
    {#if lang === "de"}
      <p>Der folgende Kandidatentext trägt den Stand <time datetime="2026-09-01">1. September 2026</time>. Er dient als datierte Implementierungsreferenz für das JSON-Format <code>cvd_policy = 1</code> und ist keine Abschrift des veröffentlichten Drafts. Aussagen zum damaligen Entwurfsstatus bleiben im Quelltext unverändert. Die deutsche Übersetzung ist informativ. Für diese Referenz ist der englische Text maßgeblich.</p>
    {:else}
      <p>The candidate text below is dated <time datetime="2026-09-01">1 September 2026</time>. It is a dated implementation reference for the JSON format <code>cvd_policy = 1</code>, not a copy of the published Internet-Draft. The source retains its original remarks about draft status. English is authoritative for this reference; the German translation is informative.</p>
    {/if}
    <p class="row">
      <a href="/schema/cvd-policy-1.schema.json">{t("spec.schema")} V1</a>
      <a href="/spec/v1.md" hreflang="en" lang="en">English Markdown</a>
      <a href="/spec/v1.de.md" hreflang="de" lang="de">Deutsch (informativ)</a>
      <a href={routePath("guide", lang) + "#csaf"}>{lang === "de" ? "CSAF-Anleitung" : "CSAF guide"}</a>
    </p>
    <nav aria-labelledby="contents">
      <h2 id="contents">{lang === "de" ? "Inhalt der Implementierungsreferenz" : "Implementation reference contents"}</h2>
      <ul class="spec-contents">
        {#each sections.filter((section) => section.depth === 2 || section.id === "csaf-vulnerability-report") as section (section.id)}
          <li><a href={"#" + section.id}>{section.title}</a></li>
        {/each}
        <li><a href="#legacy">{t("spec.legacy_title")}</a></li>
      </ul>
    </nav>
  </div>
  <!-- Only the pinned, reviewed Markdown reaches this build-time renderer. -->
  <article class="prose spec-body" aria-labelledby="reference">
    {@html html}
  </article>
  <section class="prose" id="legacy">
    <h2>{t("spec.legacy_title")}</h2>
    <p>{t("spec.legacy_body")}</p>
    <p class="row small">
      <a href="/spec/0.2.md">0.2 English</a>
      <a href="/spec/0.2.de.md">0.2 Deutsch</a>
      <a href="/schema/0.2/cvd-policy.schema.json">{t("spec.schema")} 0.2</a>
      <a href="/schema/0.1/cvd-policy.schema.json">{t("spec.schema")} 0.1</a>
      <a href="/schema/profiles/report-0.1.schema.json">report-0.1</a>
    </p>
  </section>
</div>
