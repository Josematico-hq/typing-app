import { createElement } from "./dom.js";
import {
  CHARACTER_STATE_CORRECT,
  CHARACTER_STATE_INCORRECT,
} from "../core/TypingSession.js";

const POP_DURATION_MS = 260;
const BUMP_DURATION_MS = 320;

const characterClassFor = (state, isCurrent, isSpace) => {
  const classes = ["typing__char"];
  if (isSpace) classes.push("typing__char--space");
  if (state === CHARACTER_STATE_CORRECT) classes.push("typing__char--correct");
  if (state === CHARACTER_STATE_INCORRECT) classes.push("typing__char--incorrect");
  if (isCurrent) classes.push("typing__char--current");
  return classes.join(" ");
};

const renderCharacter = (character) => {
  if (character === " ") return " ";
  if (character === "\n") return "⏎";
  return character;
};

export class TypingView {
  #container;
  #viewport;
  #characterElements = [];
  #idleClass = "typing--idle";

  constructor(container) {
    this.#container = container;
    this.#viewport = container.querySelector('[data-bind="typing.text"]');
  }

  renderLesson(lesson) {
    this.#viewport.innerHTML = "";
    this.#characterElements = [];
    for (let index = 0; index < lesson.content.length; index += 1) {
      const character = lesson.content[index];
      const element = createElement("span", {
        className: characterClassFor(null, index === 0, character === " "),
        text: renderCharacter(character),
      });
      this.#viewport.appendChild(element);
      this.#characterElements.push(element);
    }
    this.setIdle(true);
  }

  updateCharacters(characterStates, cursor, lessonContent) {
    for (let index = 0; index < this.#characterElements.length; index += 1) {
      const isSpace = lessonContent[index] === " ";
      const className = characterClassFor(characterStates[index], index === cursor, isSpace);
      const element = this.#characterElements[index];
      if (element.className !== className) element.className = className;
    }
  }

  popCharacterAt(index) {
    this.#playOneShotAnimation(index, "typing__char--pop", POP_DURATION_MS);
  }

  bumpCharacterAt(index) {
    this.#playOneShotAnimation(index, "typing__char--bump", BUMP_DURATION_MS);
  }

  #playOneShotAnimation(index, className, durationMs) {
    const element = this.#characterElements[index];
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    setTimeout(() => element.classList.remove(className), durationMs);
  }

  setIdle(isIdle) {
    this.#container.classList.toggle(this.#idleClass, isIdle);
  }

  focus() {
    this.#container.focus();
  }
}
