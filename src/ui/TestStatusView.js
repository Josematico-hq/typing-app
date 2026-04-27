import { setBindingText } from "./dom.js";

const HIDDEN_ATTRIBUTE = "hidden";

const renderTimerLabel = (snapshot, i18n) => {
  if (snapshot.isTimed && snapshot.remainingTime !== null) return snapshot.remainingTime;
  return i18n.translate("test.status.free");
};

export class TestStatusView {
  #container;

  constructor(container) {
    this.#container = container;
  }

  show(snapshot, i18n) {
    this.update(snapshot, i18n);
    this.#container.removeAttribute(HIDDEN_ATTRIBUTE);
  }

  update(snapshot, i18n) {
    setBindingText(this.#container, "test.timer", renderTimerLabel(snapshot, i18n));
    setBindingText(
      this.#container,
      "test.count",
      i18n.translate("test.status.texts", { count: snapshot.textsCompleted }),
    );
  }

  hide() {
    this.#container.setAttribute(HIDDEN_ATTRIBUTE, "");
  }
}
