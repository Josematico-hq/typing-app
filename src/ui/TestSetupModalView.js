import { createElement } from "./dom.js";

const FREE_MODE_VALUE = "free";
const SECONDS_PER_MINUTE = 60;

const DURATION_OPTIONS = [
  { value: "15", seconds: 15, labelKey: "test.setup.duration.seconds" },
  { value: "30", seconds: 30, labelKey: "test.setup.duration.seconds" },
  { value: "60", seconds: 60, labelKey: "test.setup.duration.minute" },
  { value: "120", seconds: 120, labelKey: "test.setup.duration.minutes" },
  { value: FREE_MODE_VALUE, seconds: null, labelKey: "test.setup.duration.free" },
];

const buildDurationLabel = (option, i18n) => {
  if (option.value === FREE_MODE_VALUE) return i18n.translate(option.labelKey);
  if (option.seconds % SECONDS_PER_MINUTE === 0) {
    const minutes = option.seconds / SECONDS_PER_MINUTE;
    return i18n.translate(option.labelKey, { count: minutes });
  }
  return i18n.translate(option.labelKey, { count: option.seconds });
};

export class TestSetupModalView {
  #dialog;
  #durationsContainer;
  #onStart;

  constructor(dialog, { onStart }) {
    this.#dialog = dialog;
    this.#durationsContainer = dialog.querySelector('[data-bind="test.setup.durations"]');
    this.#onStart = onStart;
  }

  render(i18n) {
    this.#durationsContainer.innerHTML = "";
    for (const option of DURATION_OPTIONS) {
      const button = createElement("button", {
        className: "test-setup__duration",
        attrs: { type: "button", "data-duration": option.value },
        text: buildDurationLabel(option, i18n),
      });
      button.addEventListener("click", () => {
        this.close();
        this.#onStart({ durationSeconds: option.seconds });
      });
      this.#durationsContainer.appendChild(button);
    }
  }

  open() {
    if (typeof this.#dialog.showModal === "function") {
      this.#dialog.showModal();
    } else {
      this.#dialog.setAttribute("open", "");
    }
    const firstButton = this.#durationsContainer.querySelector(".test-setup__duration");
    if (firstButton) firstButton.focus();
  }

  close() {
    if (typeof this.#dialog.close === "function") {
      this.#dialog.close();
    } else {
      this.#dialog.removeAttribute("open");
    }
  }

  isOpen() {
    return this.#dialog.hasAttribute("open");
  }
}
