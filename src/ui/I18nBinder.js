import { queryAll } from "./dom.js";

const ATTRIBUTE_BINDINGS = [
  { selector: "[data-i18n-title]", datasetKey: "i18nTitle", attributeName: "title" },
  { selector: "[data-i18n-aria-label]", datasetKey: "i18nAriaLabel", attributeName: "aria-label" },
];

export class I18nBinder {
  #i18n;

  constructor(i18n) {
    this.#i18n = i18n;
  }

  apply(root = document) {
    this.#applyTextContent(root);
    for (const binding of ATTRIBUTE_BINDINGS) {
      this.#applyAttribute(root, binding);
    }
  }

  #applyTextContent(root) {
    const elements = queryAll("[data-i18n]", root);
    for (const element of elements) {
      const key = element.dataset.i18n;
      if (key) element.textContent = this.#i18n.translate(key);
    }
  }

  #applyAttribute(root, { selector, datasetKey, attributeName }) {
    const elements = queryAll(selector, root);
    for (const element of elements) {
      const translationKey = element.dataset[datasetKey];
      if (translationKey) element.setAttribute(attributeName, this.#i18n.translate(translationKey));
    }
  }
}
