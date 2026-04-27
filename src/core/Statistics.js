import {
  computeAccuracyPercent,
  computeWordsPerMinute,
  formatElapsedTime,
} from "./typingMath.js";

export class Statistics {
  #startTime = null;
  #endTime = null;
  #correctCount = 0;
  #incorrectCount = 0;
  #totalKeystrokes = 0;

  reset() {
    this.#startTime = null;
    this.#endTime = null;
    this.#correctCount = 0;
    this.#incorrectCount = 0;
    this.#totalKeystrokes = 0;
  }

  start() {
    if (this.#startTime === null) {
      this.#startTime = performance.now();
    }
  }

  stop() {
    this.#endTime = performance.now();
  }

  recordCorrect() {
    this.start();
    this.#correctCount += 1;
    this.#totalKeystrokes += 1;
  }

  recordIncorrect() {
    this.start();
    this.#incorrectCount += 1;
    this.#totalKeystrokes += 1;
  }

  undoCorrect() {
    if (this.#correctCount === 0) return;
    this.#correctCount -= 1;
    this.#totalKeystrokes -= 1;
  }

  undoIncorrect() {
    if (this.#incorrectCount === 0) return;
    this.#incorrectCount -= 1;
    this.#totalKeystrokes -= 1;
  }

  get elapsedMilliseconds() {
    if (this.#startTime === null) return 0;
    const endTime = this.#endTime ?? performance.now();
    return endTime - this.#startTime;
  }

  get wordsPerMinute() {
    return computeWordsPerMinute(this.#correctCount, this.elapsedMilliseconds);
  }

  get accuracyPercent() {
    return computeAccuracyPercent(this.#correctCount, this.#totalKeystrokes);
  }

  get errorCount() {
    return this.#incorrectCount;
  }

  get formattedTime() {
    return formatElapsedTime(this.elapsedMilliseconds);
  }

  snapshot() {
    return {
      wpm: this.wordsPerMinute,
      accuracy: this.accuracyPercent,
      errors: this.errorCount,
      time: this.formattedTime,
      elapsedMilliseconds: this.elapsedMilliseconds,
    };
  }
}
