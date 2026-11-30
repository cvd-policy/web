import { getContext } from "svelte";
import { en } from "./dict/en.js";
import { de } from "./dict/de.js";
import type { Lang } from "./routes.js";

const DICTS: Record<Lang, Record<string, string>> = { en, de };
const LOCALE = Symbol("locale");

export function withLocale(lang: Lang): Map<symbol, Locale> {
  const dict = DICTS[lang];
  return new Map([[LOCALE, {
    ...translator(lang),
    lang,
    has: (key) => key in dict || key in DICTS.en,
    formatDate: (value) => {
      const parsed = new Date(value);
      if (Number.isNaN(parsed.getTime())) return value;
      return parsed.toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
        year: "numeric", month: "long", day: "numeric",
      });
    },
  }]]);
}

export function useLocale(): Locale {
  const context = getContext<Locale>(LOCALE);
  if (!context) throw new Error("Missing page locale");
  return context;
}

function fill(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

const PLURAL_RULES: Record<Lang, Intl.PluralRules> = {
  en: new Intl.PluralRules("en"),
  de: new Intl.PluralRules("de"),
};

export interface Translator {
  t(key: string, params?: Record<string, string | number>): string;
  plural(key: string, count: number, params?: Record<string, string | number>): string;
  hasPlural(key: string): boolean;
}

interface Locale extends Translator {
  lang: Lang;
  has(key: string): boolean;
  formatDate(value: string): string;
}

/** Text bound to one language, including for files that are written out. */
export function translator(lang: Lang): Translator {
  const dict = DICTS[lang];
  return {
    t: (key, params) => fill(dict[key] ?? DICTS.en[key] ?? key, params),
    plural: (key, count, params) => {
      const category = `${key}_${PLURAL_RULES[lang].select(count)}`;
      const other = `${key}_other`;
      return fill(dict[category] ?? dict[other] ?? DICTS.en[category] ?? DICTS.en[other] ?? key,
        { n: count, ...params });
    },
    hasPlural: (key) => `${key}_other` in dict || `${key}_other` in DICTS.en,
  };
}
