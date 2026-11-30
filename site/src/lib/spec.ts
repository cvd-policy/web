import { Marked, Renderer } from "marked";
import type { Lang } from "./routes.js";
import { routePath } from "./routes.js";
import english from "../../vendor/spec/v1/SPEC.md?raw";
import german from "../../vendor/spec/v1/SPEC.de.md?raw";

export function renderSpec(lang: Lang) {
  const sections: { id: string; title: string; depth: number }[] = [];
  const parser = new Marked({
    renderer: {
      heading(token) {
        const number = /^(\d+(?:\.\d+)*)\.?\s/.exec(token.text)?.[1];
        const id = token.depth === 1 ? "reference" : number
          ? `section-${number.replaceAll(".", "-")}`
          : "csaf-vulnerability-report";
        if (sections.some((section) => section.id === id)) throw new Error(`Duplicate spec anchor: ${id}`);
        sections.push({ id, title: token.text, depth: token.depth });
        const level = Math.min(token.depth + 1, 6);
        return `<h${level} id="${id}"><a class="heading-link" href="#${id}">${this.parser.parseInline(token.tokens)}</a></h${level}>\n`;
      },
      link(token) {
        // These are document links, not extension/specification identifiers in code.
        const language = /^(?:\.\/)?SPEC(\.de)?\.md(?=#|$)/.exec(token.href);
        if (language) token = {
          ...token,
          href: routePath("spec", language[1] ? "de" : "en") + token.href.slice(language[0].length),
        };
        return Renderer.prototype.link.call(this, token);
      },
      table(token) {
        return `<div class="spec-table" tabindex="0" role="region" aria-label="${lang === "de" ? "Referenztabelle" : "Reference table"}">${Renderer.prototype.table.call(this, token)}</div>`;
      },
    },
    async: false,
  });
  const html = parser.parse(lang === "de" ? german : english, { async: false });
  return { html, sections };
}
