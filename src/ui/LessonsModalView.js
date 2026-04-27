import { createElement } from "./dom.js";

const SCROLL_BLOCK_BEHAVIOR = "center";

export class LessonsModalView {
  #dialog;
  #body;
  #onLessonSelect;

  constructor(dialog, { onLessonSelect }) {
    this.#dialog = dialog;
    this.#body = dialog.querySelector('[data-bind="lessons.list"]');
    this.#onLessonSelect = onLessonSelect;
  }

  render(curriculum, currentLessonId, completedLessonIds, i18n) {
    this.#body.innerHTML = "";
    const completedSet = new Set(completedLessonIds);

    for (const stage of curriculum.stages) {
      const stageElement = createElement("section", { className: "lesson-stage" });
      const headerText = i18n.translate(stage.titleKey);
      const countText = `${stage.lessons.length}`;
      const header = createElement("header", {
        className: "lesson-stage__header",
        children: [
          createElement("span", { text: headerText }),
          createElement("span", { className: "lesson-stage__count", text: countText }),
        ],
      });

      const list = createElement("div", { className: "lesson-list" });
      for (const lesson of stage.lessons) {
        const chip = createElement("button", {
          className: this.#chipClassFor(lesson, currentLessonId, completedSet),
          attrs: {
            type: "button",
            "data-lesson-id": String(lesson.id),
            title: i18n.translate(lesson.titleKey, lesson.titleArgs),
          },
          text: String(lesson.number),
        });
        chip.addEventListener("click", () => {
          this.close();
          this.#onLessonSelect(lesson.id);
        });
        list.appendChild(chip);
      }

      stageElement.appendChild(header);
      stageElement.appendChild(list);
      this.#body.appendChild(stageElement);
    }
  }

  #chipClassFor(lesson, currentLessonId, completedSet) {
    const classes = ["lesson-chip"];
    if (lesson.id === currentLessonId) classes.push("lesson-chip--current");
    else if (completedSet.has(lesson.id)) classes.push("lesson-chip--complete");
    return classes.join(" ");
  }

  open() {
    if (typeof this.#dialog.showModal === "function") {
      this.#dialog.showModal();
    } else {
      this.#dialog.setAttribute("open", "");
    }
    const current = this.#body.querySelector(".lesson-chip--current");
    if (current) {
      current.scrollIntoView({ block: SCROLL_BLOCK_BEHAVIOR, behavior: "smooth" });
      current.focus();
    }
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
