import { createElement } from "./dom.js";

const PRESSED_DURATION_MS = 130;
const SPACE_KEY = " ";
const SPACE_LABEL = "space";

const labelFor = (key) => (key === SPACE_KEY ? SPACE_LABEL : key);

const sizeClassFor = (key) => (key === SPACE_KEY ? "key key--space" : "key");

export class KeyboardView {
  #container;
  #layout;
  #keyElements = new Map();

  constructor(container, layout) {
    this.#container = container;
    this.#layout = layout;
    this.#render();
  }

  setLayout(layout) {
    this.#layout = layout;
    this.#render();
  }

  highlightTarget(character) {
    for (const element of this.#keyElements.values()) {
      element.classList.remove("key--target");
    }
    if (!character) return;
    const baseKey = this.#layout.getBaseKey(character);
    const target = this.#keyElements.get(baseKey);
    if (target) target.classList.add("key--target");
  }

  pressKey(character) {
    if (!character) return;
    const baseKey = this.#layout.getBaseKey(character);
    const element = this.#keyElements.get(baseKey);
    if (!element) return;
    element.classList.add("key--pressed");
    setTimeout(() => element.classList.remove("key--pressed"), PRESSED_DURATION_MS);
  }

  #render() {
    this.#container.innerHTML = "";
    this.#keyElements.clear();

    for (const row of this.#layout.visualRows) {
      const rowElement = createElement("div", { className: "keyboard__row" });
      for (const key of row) {
        const keyElement = createElement("div", {
          className: sizeClassFor(key),
          attrs: { "data-key": key },
          text: labelFor(key),
        });
        rowElement.appendChild(keyElement);
        this.#keyElements.set(key, keyElement);
      }
      this.#container.appendChild(rowElement);
    }
  }
}
