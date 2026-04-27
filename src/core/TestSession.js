import {
  computeAccuracyPercent,
  computeWordsPerMinute,
  formatElapsedTime,
  formatRemainingTime,
} from "./typingMath.js";

const ONE_SECOND_MS = 1000;

export class TestSession {
  #durationSeconds;
  #startedAt = null;
  #endedAt = null;
  #correctCount = 0;
  #incorrectCount = 0;
  #textsCompleted = 0;
  #isActive = false;

  constructor({ durationSeconds = null } = {}) {
    this.#durationSeconds = durationSeconds;
  }

  start() {
    if (this.#isActive) return;
    this.#startedAt = performance.now();
    this.#isActive = true;
  }

  stop() {
    if (!this.#isActive) return;
    this.#endedAt = performance.now();
    this.#isActive = false;
  }

  recordCorrect() {
    if (!this.#isActive) return;
    this.#correctCount += 1;
  }

  recordIncorrect() {
    if (!this.#isActive) return;
    this.#incorrectCount += 1;
  }

  undoCorrect() {
    if (!this.#isActive) return;
    if (this.#correctCount === 0) return;
    this.#correctCount -= 1;
  }

  undoIncorrect() {
    if (!this.#isActive) return;
    if (this.#incorrectCount === 0) return;
    this.#incorrectCount -= 1;
  }

  noteTextCompleted() {
    if (!this.#isActive) return;
    this.#textsCompleted += 1;
  }

  get isActive() {
    return this.#isActive;
  }

  get isTimed() {
    return this.#durationSeconds !== null;
  }

  get hasExpired() {
    if (!this.isTimed) return false;
    return this.#elapsedMilliseconds() >= this.#durationSeconds * ONE_SECOND_MS;
  }

  snapshot() {
    const elapsedMilliseconds = this.#elapsedMilliseconds();
    const totalKeystrokes = this.#correctCount + this.#incorrectCount;
    return {
      wpm: computeWordsPerMinute(this.#correctCount, elapsedMilliseconds),
      accuracy: computeAccuracyPercent(this.#correctCount, totalKeystrokes),
      errors: this.#incorrectCount,
      time: formatElapsedTime(elapsedMilliseconds),
      remainingTime: this.#remainingTime(),
      remainingSeconds: this.#remainingSeconds(),
      isTimed: this.isTimed,
      durationSeconds: this.#durationSeconds,
      textsCompleted: this.#textsCompleted,
      keystrokes: totalKeystrokes,
    };
  }

  #elapsedMilliseconds() {
    if (this.#startedAt === null) return 0;
    const reference = this.#endedAt ?? performance.now();
    return reference - this.#startedAt;
  }

  #remainingSeconds() {
    if (!this.isTimed) return null;
    const remainingMs = this.#durationSeconds * ONE_SECOND_MS - this.#elapsedMilliseconds();
    return Math.max(0, Math.ceil(remainingMs / ONE_SECOND_MS));
  }

  #remainingTime() {
    const remainingSeconds = this.#remainingSeconds();
    if (remainingSeconds === null) return null;
    return formatRemainingTime(remainingSeconds);
  }
}
