<script lang="ts">
  import { useLocale } from "./lib/i18n.svelte.js";
  import { isTool, NAV, routePath, type RouteId } from "./lib/routes.js";
  import LangToggle from "./components/LangToggle.svelte";
  import Home from "./routes/Home.svelte";
  import Guide from "./routes/Guide.svelte";
  import Spec from "./routes/Spec.svelte";
  import Tools from "./routes/Tools.svelte";
  import Faq from "./routes/Faq.svelte";
  import Imprint from "./routes/Imprint.svelte";
  import NotFound from "./routes/NotFound.svelte";
  import ToolIntro from "./routes/ToolIntro.svelte";

  let { route }: { route: RouteId } = $props();
  const { lang, t } = useLocale();
  const pages = { home: Home, guide: Guide, spec: Spec, tools: Tools, faq: Faq, imprint: Imprint, notFound: NotFound };
</script>

<div class="shell">
  <a class="skip-link" href="#main">{t("nav.skip")}</a>
  <header class="site-header no-print">
    <div class="container">
      <a class="brand" href={routePath("home", lang)}>CVD Policy</a>
      <nav class="nav" aria-label={t("nav.main")}>
        {#each NAV as id}
          <a href={routePath(id, lang)} aria-current={route === id ? "page" : undefined}>{t(`nav.${id}`)}</a>
        {/each}
      </nav>
      <LangToggle {route} />
    </div>
  </header>
  <main id="main" tabindex="-1">
    <div class="container">
      {#if isTool(route)}
        <ToolIntro tool={route} />
      {:else}
        {@const Page = pages[route]}
        <Page />
      {/if}
    </div>
  </main>
  <footer class="site-footer no-print">
    <div class="container">
      <p>{t("footer.funding")}</p>
      <p>{t("footer.privacy")}</p>
      <p class="small">
        {t("footer.licence")}
        · <a href={routePath("explain", lang)}>{t("nav.explain")}</a>
        · <a href={routePath("imprint", lang)}>{t("nav.imprint")}</a>
      </p>
    </div>
  </footer>
</div>
