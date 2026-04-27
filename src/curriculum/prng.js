const HASH_PRIME_A = 2654435761;
const HASH_PRIME_B = 1597334677;
const STATE_INCREMENT = 0x6d2b79f5;
const STATE_MUL_A = 0x85ebca6b;
const STATE_MUL_B = 0xc2b2ae35;
const STATE_SHIFT_A = 15;
const STATE_SHIFT_B = 13;
const STATE_SHIFT_C = 16;
const FLOAT_DIVISOR = 4294967296;

export const hashSeed = (input) => {
  if (typeof input === "number") return input >>> 0;
  let hash = 2166136261 >>> 0;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export const createRandom = (seed) => {
  let state = (hashSeed(seed) + HASH_PRIME_A) >>> 0;
  state = Math.imul(state ^ (state >>> STATE_SHIFT_A), HASH_PRIME_B) >>> 0;

  const next = () => {
    state = (state + STATE_INCREMENT) >>> 0;
    let result = Math.imul(state ^ (state >>> STATE_SHIFT_B), STATE_MUL_A);
    result = Math.imul(result ^ (result >>> STATE_SHIFT_A), STATE_MUL_B);
    return ((result ^ (result >>> STATE_SHIFT_C)) >>> 0) / FLOAT_DIVISOR;
  };

  return {
    next,
    int: (min, maxExclusive) => Math.floor(next() * (maxExclusive - min)) + min,
    pick: (collection) => collection[Math.floor(next() * collection.length)],
    shuffle: (collection) => {
      const copy = collection.slice();
      for (let index = copy.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(next() * (index + 1));
        [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
      }
      return copy;
    },
  };
};
