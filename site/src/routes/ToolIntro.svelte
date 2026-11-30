<script lang="ts">
  import { useLocale } from "../lib/i18n.svelte.js";
  import ProjectStatus from "../components/ProjectStatus.svelte";
  import { routePath, type Tool } from "../lib/routes.js";

  let { tool }: { tool: Tool } = $props();
  const { t, lang } = useLocale();
  const heading = { generate: "generate.v1_title", validate: "validate.v1_title", explain: "explain.title" };
  const lead = { generate: "generate.v1_lead", validate: "validate.v1_lead", explain: "explain.lead" };
</script>

<div class="stack">
  <div class="prose no-print">
    <h1>{t(heading[tool])}</h1>
    <p>{t(lead[tool])}</p>
    <noscript><p>{t("tool.noscript")}</p></noscript>
  </div>
  <div class="tool-workspace">
    <p id="tool-status" role="status" hidden>{t("tool.loading")}</p>
    <div id="tool" data-tool={tool} data-load-error={t("tool.load_error")} data-leave={t("tool.leave")}></div>
  </div>
  <section class="prose no-print" aria-labelledby="tool-help">
    <h2 id="tool-help">{t("tool.help_title")}</h2>
    {#if tool === "validate"}
      <p>{t("validate.local_scope")}</p>
      <p>{t("validate.deployed_help")} <code>npx @cvd-policy/cli@0.6.0 check example.com</code></p>
    {:else if tool === "generate"}
      <p>{t("tool.generate_scope")}</p>
    {:else}
      <p>{t("explain.legacy_notice")}</p>
    {/if}
    {#if tool !== "explain"}<ProjectStatus />{/if}
    <p class="row">
      <a href={routePath("guide", lang)}>{t("nav.guide")}</a>
      <a href={routePath(tool === "explain" ? "validate" : "spec", lang)}>{t(tool === "explain" ? "nav.validate" : "nav.spec")}</a>
    </p>
  </section>
</div>
