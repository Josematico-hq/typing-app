const fillToLength = (generator, minLength, separator = " ") => {
  const parts = [];
  let totalLength = 0;
  while (totalLength < minLength) {
    const next = generator();
    if (!next) break;
    parts.push(next);
    totalLength += next.length + separator.length;
  }
  return parts.join(separator);
};

const repeatGroup = (character, groupSize) => character.repeat(groupSize);

const buildAlternation = (firstKey, secondKey, repetitions) => {
  let result = "";
  for (let index = 0; index < repetitions; index += 1) {
    result += index % 2 === 0 ? firstKey : secondKey;
  }
  return result;
};

export const generateRepetitionDrill = (keys, targetLength, random) => {
  const groupSize = 3;
  return fillToLength(() => {
    const character = random.pick(keys);
    return repeatGroup(character, groupSize);
  }, targetLength);
};

export const generatePairAlternationDrill = (firstKey, secondKey, targetLength, random) => {
  return fillToLength(() => {
    const groupSize = random.int(2, 5);
    const useStartFirst = random.next() > 0.5;
    return buildAlternation(
      useStartFirst ? firstKey : secondKey,
      useStartFirst ? secondKey : firstKey,
      groupSize,
    );
  }, targetLength);
};

export const generateMixedDrill = (keys, targetLength, random) => {
  return fillToLength(() => {
    const groupSize = random.int(2, 5);
    let group = "";
    for (let index = 0; index < groupSize; index += 1) {
      group += random.pick(keys);
    }
    return group;
  }, targetLength);
};

export const generateBigramDrill = (bigrams, targetLength, random) => {
  return fillToLength(() => {
    const groupSize = random.int(2, 4);
    let group = "";
    for (let index = 0; index < groupSize; index += 1) {
      group += random.pick(bigrams);
    }
    return group;
  }, targetLength);
};

export const generateWordSequence = (wordPool, targetLength, random) => {
  return fillToLength(() => random.pick(wordPool), targetLength);
};

export const generateCapitalDrill = (basePool, capitalPool, targetLength, random) => {
  return fillToLength(() => {
    const useCapital = random.next() > 0.55;
    return useCapital ? random.pick(capitalPool) : random.pick(basePool);
  }, targetLength);
};
