import { setBindingText } from "./dom.js";

export class StatsView {
  #container;

  constructor(container) {
    this.#container = container;
  }

  render(snapshot) {
    setBindingText(this.#container, "stats.wpm", String(snapshot.wpm));
    setBindingText(this.#container, "stats.accuracy", `${snapshot.accuracy}%`);
    setBindingText(this.#container, "stats.time", snapshot.time);
    setBindingText(this.#container, "stats.errors", String(snapshot.errors));
  }
}
