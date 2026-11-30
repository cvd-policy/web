<script lang="ts">
  import { useLocale } from "../lib/i18n.svelte.js";
  import { DRAFT } from "../lib/project.js";
  const { lang } = useLocale();
</script>
<p class="project-status">
  <a href={DRAFT.revision}>{DRAFT.name}</a>:
  {lang === "de" ? "öffentlicher Internet-Draft vom" : "public Internet-Draft dated"}
  <time datetime={DRAFT.published}>{lang === "de" ? "30. November 2026" : "30 November 2026"}</time>.
  {lang === "de" ? "Kein RFC und keine Zertifizierung." : "Not an RFC or certification."}
</p>
