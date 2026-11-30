<script lang="ts">
  import { onMount } from "svelte";
  import { validateText } from "@cvd-policy/core";
  import type { CvdPolicyDocument } from "@cvd-policy/core";
  import CodeBlock from "../components/CodeBlock.svelte";
  import ExplainCard from "../components/ExplainCard.svelte";
  import FileDrop from "../components/FileDrop.svelte";
  import { examples } from "../lib/examples.js";
  import { useLocale } from "../lib/i18n.svelte.js";
  import { decodeDraft } from "../lib/share.js";
  const { t } = useLocale();

  let raw = $state("");
  let showRaw = $state(false);

  // A document may arrive in the fragment, which browsers never send to a server.
  onMount(() => {
    const loadFragment = async () => {
      const hash = location.hash;
      const previous = raw;
      const doc = await decodeDraft(hash.slice(1));
      if (doc && location.hash === hash && raw === previous) raw = JSON.stringify(doc, null, 2);
    };
    void loadFragment();
    window.addEventListener("hashchange", loadFragment);
    return () => window.removeEventListener("hashchange", loadFragment);
  });

  const parsed = $derived.by(() => {
    if (raw.trim() === "") return null;
    const result = validateText(raw);
    try {
      return { doc: JSON.parse(raw) as CvdPolicyDocument, valid: result.valid };
    } catch {
      return null;
    }
  });
</script>

<div class="stack">

  {#if parsed}
    <div class="stack">
      {#if !parsed.valid}
        <p class="notice">{t("validate.result_invalid")}</p>
      {/if}

      <ExplainCard doc={parsed.doc} />

      <p class="small mute">{t("explain.no_rating")}</p>

      <div class="row no-print">
        <button type="button" class="btn btn-sm" onclick={() => (showRaw = !showRaw)}>
          {showRaw ? t("explain.hide_raw") : t("explain.show_raw")}
        </button>
        <button type="button" class="btn btn-sm" onclick={() => window.print()}>
          {t("common.print")}
        </button>
      </div>

      {#if showRaw}
        <CodeBlock code={raw} title="legacy-cvd.json" copyable />
      {/if}
    </div>
  {:else}
    <div class="stack no-print">
      <div class="field">
        <label for="explain-input">{t("explain.paste_hint")}</label>
        <textarea id="explain-input" bind:value={raw} spellcheck="false"></textarea>
      </div>
      <FileDrop onload={(text) => (raw = text)} />
      <div class="row">
        {#each examples as example (example.name)}
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => (raw = JSON.stringify(example.doc, null, 2))}
          >
            {example.name}
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>
