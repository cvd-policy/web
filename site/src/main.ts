import { mount, type Component } from "svelte";
import { withLocale } from "./lib/i18n.svelte.js";
import { isTool, type Tool } from "./lib/routes.js";

const pages = {
  generate: () => import("./routes/Generate.svelte"),
  validate: () => import("./routes/Validate.svelte"),
  explain: () => import("./routes/Explain.svelte"),
} satisfies Record<Tool, () => Promise<{ default: Component }>>;

const target = document.getElementById("tool");
const status = document.getElementById("tool-status");
const tool = target?.dataset.tool;
if (target && status && isTool(tool)) {
  status.hidden = false;
  void pages[tool]()
    .then(({ default: Page }) => {
      mount(Page, { target, context: withLocale(document.documentElement.lang === "de" ? "de" : "en") });
      status.hidden = true;
      protectEdits(target);
    })
    .catch((error: unknown) => {
      status.textContent = target.dataset.loadError ?? "";
      console.error(error);
    });
}

function protectEdits(target: HTMLElement) {
  let dirty = false;
  const beforeUnload = (event: BeforeUnloadEvent) => {
    event.preventDefault();
    event.returnValue = true;
  };
  const markDirty = () => {
    if (dirty) return;
    dirty = true;
    window.addEventListener("beforeunload", beforeUnload);
  };
  // A language switch disarms the second prompt; Back may restore this page.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && dirty) window.addEventListener("beforeunload", beforeUnload);
  });
  for (const type of ["input", "change", "drop"]) target.addEventListener(type, markDirty, true);
  target.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("button")) markDirty();
  }, true);
  // The legacy explainer can also initialize from a private, client-side fragment.
  if (target.dataset.tool === "explain") {
    const protectFragment = () => {
      if (/[#&](?:p|s)=/.test(location.hash)) markDirty();
    };
    protectFragment();
    window.addEventListener("hashchange", protectFragment);
  }

  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-language]")) {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (link.pathname === location.pathname) {
        event.preventDefault();
      } else if (dirty) {
        if (!window.confirm(target.dataset.leave ?? "")) event.preventDefault();
        else window.removeEventListener("beforeunload", beforeUnload);
      }
    });
  }
}
