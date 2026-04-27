import { setBindingText } from "./dom.js";

const FOCUS_DELAY_MS = 60;
const SHOWN_CLASS = "completion--shown";

export class TestResultsView {
  #container;

  constructor(container) {
    this.#container = container;
  }

  show(snapshot) {
    setBindingText(this.#container, "test.results.wpm", String(snapshot.wpm));
    setBindingText(this.#container, "test.results.accuracy", `${snapshot.accuracy}%`);
    setBindingText(this.#container, "test.results.time", snapshot.time);
    setBindingText(this.#container, "test.results.texts", String(snapshot.textsCompleted));
    this.#container.classList.add(SHOWN_CLASS);
    this.#container.setAttribute("aria-hidden", "false");
    const restartButton = this.#container.querySelector('[data-action="restart-test"]');
    if (restartButton) {
      setTimeout(() => restartButton.focus({ preventScroll: true }), FOCUS_DELAY_MS);
    }
  }

  hide() {
    this.#container.classList.remove(SHOWN_CLASS);
    this.#container.setAttribute("aria-hidden", "true");
  }

  isOpen() {
    return this.#container.classList.contains(SHOWN_CLASS);
  }
}
