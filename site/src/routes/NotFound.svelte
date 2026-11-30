<script lang="ts">
  import { useLocale } from "../lib/i18n.svelte.js";
  import { NAV, routePath } from "../lib/routes.js";
  const { lang, t } = useLocale();
  const suggestions = ["home", ...NAV] as const;
</script>
<div class="stack">
  <div class="prose">
    <h1>{t("notfound.title")}</h1>
    <p class="lead">{t("notfound.lead")}</p>
  </div>
  <div class="row">
    {#each suggestions as route}
      <a class="btn btn-sm" href={routePath(route, lang)}>{t(`nav.${route}`)}</a>
    {/each}
  </div>
</div>
