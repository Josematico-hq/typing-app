import { setBindingText } from "./dom.js";

const PERCENT_BASE = 100;
const HIDDEN_ATTRIBUTE = "hidden";

export class LessonMetaView {
  #container;
  #progressBar;

  constructor(container) {
    this.#container = container;
    this.#progressBar = container.querySelector('[data-bind="progress.bar"]');
  }

  renderLesson(lesson, totalLessons, i18n) {
    setBindingText(
      this.#container,
      "lesson.index",
      i18n.translate("lessons.lessonOf", { current: lesson.number, total: totalLessons }),
    );
    const titleText = i18n.translate(lesson.titleKey, lesson.titleArgs);
    setBindingText(this.#container, "lesson.title", titleText);
  }

  updateProgress(progressRatio) {
    const percent = Math.min(PERCENT_BASE, Math.max(0, progressRatio * PERCENT_BASE));
    this.#progressBar.style.width = `${percent}%`;
  }

  show() {
    this.#container.removeAttribute(HIDDEN_ATTRIBUTE);
  }

  hide() {
    this.#container.setAttribute(HIDDEN_ATTRIBUTE, "");
  }
}
