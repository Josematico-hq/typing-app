export class EventBus {
  #handlers = new Map();

  on(eventName, handler) {
    if (!this.#handlers.has(eventName)) {
      this.#handlers.set(eventName, new Set());
    }
    this.#handlers.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const handlers = this.#handlers.get(eventName);
    if (handlers) handlers.delete(handler);
  }

  emit(eventName, payload) {
    const handlers = this.#handlers.get(eventName);
    if (!handlers) return;
    for (const handler of handlers) handler(payload);
  }
}

export const APP_EVENTS = Object.freeze({
  LESSON_STARTED: "lesson:started",
  LESSON_PROGRESS: "lesson:progress",
  LESSON_COMPLETED: "lesson:completed",
  CHARACTER_CORRECT: "character:correct",
  CHARACTER_INCORRECT: "character:incorrect",
  CHARACTER_UNDONE: "character:undone",
});
