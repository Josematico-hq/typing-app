import { setBindingText } from "./dom.js";

const FOCUS_DELAY_MS = 60;
const TARGET_MET_MODIFIER = "completion__target--met";
const TARGET_MISSED_MODIFIER = "completion__target--missed";

export class CompletionView {
  #container;
  #targetElement;
  #shownClass = "completion--shown";

  constructor(container) {
    this.#container = container;
    this.#targetElement = container.querySelector('[data-bind="completion.target"]');
  }

  show(snapshot, i18n) {
    setBindingText(this.#container, "completion.wpm", String(snapshot.stats.wpm));
    setBindingText(this.#container, "completion.accuracy", `${snapshot.stats.accuracy}%`);
    setBindingText(this.#container, "completion.time", snapshot.stats.time);
    this.#renderTarget(snapshot.meetsTargets, i18n);
    this.#container.classList.add(this.#shownClass);
    this.#container.setAttribute("aria-hidden", "false");

    const nextButton = this.#container.querySelector('[data-action="next-lesson"]');
    if (nextButton) {
      setTimeout(() => nextButton.focus({ preventScroll: true }), FOCUS_DELAY_MS);
    }
  }

  hide() {
    this.#container.classList.remove(this.#shownClass);
    this.#container.setAttribute("aria-hidden", "true");
  }

  #renderTarget(meetsTargets, i18n) {
    if (!this.#targetElement) return;
    const translationKey = meetsTargets ? "completion.targetMet" : "completion.targetMissed";
    this.#targetElement.textContent = i18n.translate(translationKey);
    this.#targetElement.classList.toggle(TARGET_MET_MODIFIER, meetsTargets);
    this.#targetElement.classList.toggle(TARGET_MISSED_MODIFIER, !meetsTargets);
  }
}
