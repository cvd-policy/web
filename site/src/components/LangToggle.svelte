<script lang="ts">
  import { useLocale } from "../lib/i18n.svelte.js";
  import { LANGS, routePath, type RouteId } from "../lib/routes.js";
  let { route }: { route: RouteId } = $props();
  const { lang, t } = useLocale();
  const labels = { en: "English", de: "Deutsch" };
</script>

<nav class="lang-toggle" aria-label={t("lang.switch")}>
  {#each LANGS as language}
    <a href={routePath(route === "notFound" ? "home" : route, language)}
       lang={language} hreflang={language} aria-label={labels[language]}
       aria-current={lang === language ? "page" : undefined}
       data-language>{language.toUpperCase()}</a>
  {/each}
</nav>
