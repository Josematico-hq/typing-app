import { APP_EVENTS } from "./EventBus.js";
import { Statistics } from "./Statistics.js";

export const CHARACTER_STATE_PENDING = "pending";
export const CHARACTER_STATE_CORRECT = "correct";
export const CHARACTER_STATE_INCORRECT = "incorrect";

const isPrintableCharacter = (key) => key.length === 1;

export class TypingSession {
  #lesson = null;
  #characterStates = [];
  #cursor = 0;
  #completed = false;
  #statistics = new Statistics();
  #eventBus;

  constructor(eventBus) {
    this.#eventBus = eventBus;
  }

  loadLesson(lesson) {
    this.#lesson = lesson;
    this.#characterStates = new Array(lesson.content.length).fill(CHARACTER_STATE_PENDING);
    this.#cursor = 0;
    this.#completed = false;
    this.#statistics.reset();
    this.#eventBus.emit(APP_EVENTS.LESSON_STARTED, { lesson, snapshot: this.snapshot() });
  }

  get lesson() {
    return this.#lesson;
  }

  get isCompleted() {
    return this.#completed;
  }

  get cursor() {
    return this.#cursor;
  }

  get characterStates() {
    return this.#characterStates;
  }

  get statistics() {
    return this.#statistics;
  }

  handleKey(key) {
    if (this.#completed || !this.#lesson) return;

    if (key === "Backspace") {
      this.#handleBackspace();
      return;
    }

    if (!isPrintableCharacter(key)) return;

    const expectedCharacter = this.#lesson.content[this.#cursor];
    const isMatch = key === expectedCharacter;

    if (isMatch) {
      this.#characterStates[this.#cursor] = CHARACTER_STATE_CORRECT;
      this.#statistics.recordCorrect();
      this.#eventBus.emit(APP_EVENTS.CHARACTER_CORRECT, { index: this.#cursor, character: key });
    } else {
      this.#characterStates[this.#cursor] = CHARACTER_STATE_INCORRECT;
      this.#statistics.recordIncorrect();
      this.#eventBus.emit(APP_EVENTS.CHARACTER_INCORRECT, {
        index: this.#cursor,
        expected: expectedCharacter,
        received: key,
      });
    }

    this.#cursor += 1;
    this.#eventBus.emit(APP_EVENTS.LESSON_PROGRESS, { snapshot: this.snapshot() });

    if (this.#cursor >= this.#lesson.content.length) {
      this.#finishLesson();
    }
  }

  #handleBackspace() {
    if (this.#cursor === 0) return;
    this.#cursor -= 1;
    const previousState = this.#characterStates[this.#cursor];
    if (previousState === CHARACTER_STATE_CORRECT) this.#statistics.undoCorrect();
    else if (previousState === CHARACTER_STATE_INCORRECT) this.#statistics.undoIncorrect();
    this.#characterStates[this.#cursor] = CHARACTER_STATE_PENDING;
    this.#eventBus.emit(APP_EVENTS.CHARACTER_UNDONE, {
      index: this.#cursor,
      previousState,
    });
    this.#eventBus.emit(APP_EVENTS.LESSON_PROGRESS, { snapshot: this.snapshot() });
  }

  #finishLesson() {
    this.#completed = true;
    this.#statistics.stop();
    const finalSnapshot = this.snapshot();
    this.#eventBus.emit(APP_EVENTS.LESSON_COMPLETED, { lesson: this.#lesson, snapshot: finalSnapshot });
  }

  expectedNextCharacter() {
    if (!this.#lesson || this.#completed) return null;
    return this.#lesson.content[this.#cursor];
  }

  progressRatio() {
    if (!this.#lesson) return 0;
    return this.#cursor / this.#lesson.content.length;
  }

  snapshot() {
    return {
      cursor: this.#cursor,
      progress: this.progressRatio(),
      stats: this.#statistics.snapshot(),
      isCompleted: this.#completed,
      meetsTargets: this.#meetsTargets(),
    };
  }

  #meetsTargets() {
    if (!this.#lesson || !this.#completed) return false;
    const stats = this.#statistics.snapshot();
    return stats.wpm >= this.#lesson.targetWpm && stats.accuracy >= this.#lesson.targetAccuracy;
  }
}
