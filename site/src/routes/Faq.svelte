<script lang="ts">
  import ProjectStatus from "../components/ProjectStatus.svelte";
  import { useLocale } from "../lib/i18n.svelte.js";
  import { routePath } from "../lib/routes.js";
  const { lang, t } = useLocale();
  const entries = ["legal", "prohibit", "cra", "machine", "versions", "securitytxt_write", "signed", "who", "without"];
</script>

<div class="stack prose">
  <h1>{lang === "de" ? "Häufige Fragen zu CVD Policy" : "CVD Policy FAQ"}</h1>
  <section>
    <h2>{lang === "de" ? "Was ist eine CVD Policy?" : "What is a CVD policy?"}</h2>
    <p>{lang === "de" ? "Eine Richtlinie zur Coordinated Vulnerability Disclosure beschreibt, wie eine Organisation mit Schwachstellenmeldungen umgeht. Das offene JSON-Format macht Meldeumfang, Kontaktwege, Testregeln und Meldepräferenzen für Werkzeuge lesbar." : "A coordinated vulnerability disclosure policy describes how an organization handles vulnerability reports. This open JSON format makes reporting scope, contact channels, testing rules and reporting preferences readable by tools."}</p>
  </section>
  <section>
    <h2>{lang === "de" ? "Wozu dient das Format?" : "What does the format help with?"}</h2>
    <p>{lang === "de" ? "Betreiber können ihre Regeln maschinenlesbar veröffentlichen. Meldende und Werkzeuge können sie nachlesen, statt sie aus Freitext abzuleiten. Eine Policy ist keine rechtliche Testerlaubnis." : "Operators can publish their rules in a machine-readable form. Reporters and tools can read the statement rather than infer rules from prose. A policy does not give legal permission to test."}</p>
  </section>
  <section><h2>{t("faq.q_securitytxt")}</h2><p>{t("faq.a_securitytxt")}</p></section>
  <section>
    <h2>{lang === "de" ? "Was bedeutet die CSAF-Deklaration?" : "What does the CSAF declaration mean?"}</h2>
    <p>{lang === "de" ? "Sie nennt Kontaktwege für strukturierte Schwachstellenberichte im gebundenen CSAF-Profil. Sie prüft keinen Bericht, bestätigt keinen funktionierenden Kanal und definiert keinen automatischen Versand." : "It names contact channels for structured vulnerability reports in the bound CSAF profile. It does not validate a report, prove the channel works or define automatic transmission."} <a href={routePath("guide", lang) + "#csaf"}>{lang === "de" ? "CSAF-Profil und Beispiel" : "CSAF profile and example"}</a></p>
  </section>
  <section>
    <h2>{lang === "de" ? "Wie erstelle ich eine Policy?" : "How do I create a policy?"}</h2>
    <p>{lang === "de" ? "Nutzen Sie den geführten Editor oder geben Sie JSON ein. Der Generator bereitet Dateien zum Download vor, veröffentlicht sie aber nicht." : "Use the guided editor or enter JSON. The generator prepares files for download but does not publish them."} <a href={routePath("generate", lang)}>{t("nav.generate")}</a> · <a href={routePath("guide", lang)}>{t("nav.guide")}</a></p>
  </section>
  <section>
    <h2>{lang === "de" ? "Was prüft der Browser-Validator?" : "What does the browser validator check?"}</h2>
    <p>{lang === "de" ? "Er prüft lokal Struktur und Semantik der eingegebenen Policy. Für Version 1 wertet er eine CSAF-Deklaration separat aus. Ob eine Policy korrekt veröffentlicht und für den Host maßgeblich ist, ist eine andere Frage." : "It checks the structure and semantics of the supplied policy locally. For version 1, it assesses a CSAF declaration separately. Whether the policy is correctly deployed and authoritative for a host is a separate question."} <a href={routePath("validate", lang)}>{t("nav.validate")}</a></p>
  </section>
  <section>
    <h2>{lang === "de" ? "Ist das ein Standard oder eine Zertifizierung?" : "Is this a standard or a certification?"}</h2>
    <ProjectStatus />
    <p>{lang === "de" ? "Dokumentrevision, JSON-Formatwert und Paketversionen sind unabhängig. Die Vorschläge für das Feld in security.txt und den Medientyp können sich ändern." : "The document revision, JSON format value and package versions are independent. The proposed security.txt field and media type may change."} <a href={routePath("spec", lang)}>{t("nav.spec")}</a></p>
  </section>
  <section><h2>{t("faq.q_data")}</h2><p>{t("faq.a_data")}</p></section>
  {#each entries as entry (entry)}
    <section><h2>{t(`faq.q_${entry}`)}</h2><p>{t(`faq.a_${entry}`)}</p></section>
  {/each}
</div>
