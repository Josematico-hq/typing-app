import { SENTENCES_LITERARY, PARAGRAPHS_LITERARY } from "./corpus.js";

const TEST_TEXT_POOL = [...SENTENCES_LITERARY, ...PARAGRAPHS_LITERARY];

export class TestTextSource {
  #lastIndex = -1;
  #pool;

  constructor(pool = TEST_TEXT_POOL) {
    this.#pool = pool;
  }

  next() {
    if (this.#pool.length === 0) return "";
    let index = Math.floor(Math.random() * this.#pool.length);
    if (this.#pool.length > 1 && index === this.#lastIndex) {
      index = (index + 1) % this.#pool.length;
    }
    this.#lastIndex = index;
    return this.#pool[index];
  }
}
