import { createRandom } from "./prng.js";
import {
  STAGE_DEFINITIONS,
  STAGE_HOME_ROW,
  STAGE_TOP_ROW,
  STAGE_BOTTOM_ROW,
  STAGE_ALL_LETTERS,
  STAGE_CAPITALS,
  STAGE_NUMBERS,
  STAGE_SYMBOLS,
  STAGE_BIGRAMS,
  STAGE_WORDS,
  STAGE_PHRASES,
  STAGE_SENTENCES,
  STAGE_PARAGRAPHS,
} from "./stages.js";
import {
  COMMON_BIGRAMS,
  COMMON_WORDS_BASIC,
  COMMON_WORDS_INTERMEDIATE,
  COMMON_WORDS_ADVANCED,
  COMMON_PHRASES,
  SENTENCES_LITERARY,
  PARAGRAPHS_LITERARY,
  HOME_ROW_ONLY_WORDS,
  NUMBER_PATTERNS,
  SYMBOL_PATTERNS,
  CAPITAL_WORD_GROUPS,
} from "./corpus.js";
import {
  generateRepetitionDrill,
  generatePairAlternationDrill,
  generateMixedDrill,
  generateBigramDrill,
  generateWordSequence,
  generateCapitalDrill,
} from "./text-generators.js";
import {
  DEFAULT_KEYBOARD_LAYOUT_ID,
  getKeyboardLayout,
} from "./layouts/index.js";

const DEFAULT_CURRICULUM_SEED = "typing-tutorial-v1";

const TARGET_LENGTH_BY_STAGE = {
  [STAGE_HOME_ROW]: 90,
  [STAGE_TOP_ROW]: 110,
  [STAGE_BOTTOM_ROW]: 130,
  [STAGE_ALL_LETTERS]: 150,
  [STAGE_CAPITALS]: 160,
  [STAGE_NUMBERS]: 130,
  [STAGE_SYMBOLS]: 150,
  [STAGE_BIGRAMS]: 170,
  [STAGE_WORDS]: 200,
  [STAGE_PHRASES]: 220,
  [STAGE_SENTENCES]: 260,
  [STAGE_PARAGRAPHS]: 340,
};

const TARGET_METRICS_BY_STAGE = {
  [STAGE_HOME_ROW]: { wpm: 12, accuracy: 92 },
  [STAGE_TOP_ROW]: { wpm: 16, accuracy: 92 },
  [STAGE_BOTTOM_ROW]: { wpm: 20, accuracy: 93 },
  [STAGE_ALL_LETTERS]: { wpm: 24, accuracy: 94 },
  [STAGE_CAPITALS]: { wpm: 26, accuracy: 94 },
  [STAGE_NUMBERS]: { wpm: 24, accuracy: 94 },
  [STAGE_SYMBOLS]: { wpm: 26, accuracy: 94 },
  [STAGE_BIGRAMS]: { wpm: 32, accuracy: 95 },
  [STAGE_WORDS]: { wpm: 38, accuracy: 95 },
  [STAGE_PHRASES]: { wpm: 42, accuracy: 96 },
  [STAGE_SENTENCES]: { wpm: 48, accuracy: 96 },
  [STAGE_PARAGRAPHS]: { wpm: 55, accuracy: 96 },
};

const findStage = (stageId) => STAGE_DEFINITIONS.find((stage) => stage.id === stageId);

const formatKeyLabel = (key) => key.toUpperCase();

const buildIntroductionLessons = (stage, learnedKeys, layout, random) => {
  const lessons = [];
  const targetLength = TARGET_LENGTH_BY_STAGE[stage.id];
  const accumulator = [...learnedKeys];

  for (const [firstKey, secondKey] of layout.introductionGroupsFor(stage.id)) {
    const labels = `${formatKeyLabel(firstKey)} ${formatKeyLabel(secondKey)}`;
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.introduce",
      titleArgs: { keys: labels },
      content: generateRepetitionDrill([firstKey, secondKey], targetLength, random),
      newKeys: [firstKey, secondKey],
    });

    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.alternate",
      titleArgs: { keys: labels },
      content: generatePairAlternationDrill(firstKey, secondKey, targetLength, random),
      newKeys: [firstKey, secondKey],
    });

    accumulator.push(firstKey, secondKey);
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.combine",
      titleArgs: { keys: labels },
      content: generateMixedDrill(accumulator, targetLength, random),
      newKeys: [firstKey, secondKey],
    });
  }

  return { lessons, accumulator };
};

const buildDrillLessons = (stage, keys, count, random) => {
  const targetLength = TARGET_LENGTH_BY_STAGE[stage.id];
  const lessons = [];
  for (let index = 0; index < count; index += 1) {
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.drill",
      titleArgs: { number: index + 1 },
      content: generateMixedDrill(keys, targetLength, random),
      newKeys: [],
    });
  }
  return lessons;
};

const buildWordLessons = (stage, wordPool, count, random) => {
  const targetLength = TARGET_LENGTH_BY_STAGE[stage.id];
  const lessons = [];
  for (let index = 0; index < count; index += 1) {
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.words",
      titleArgs: { number: index + 1 },
      content: generateWordSequence(wordPool, targetLength, random),
      newKeys: [],
    });
  }
  return lessons;
};

const buildHomeRowStage = (layout, random) => {
  const stage = findStage(STAGE_HOME_ROW);
  const { lessons: introLessons, accumulator } = buildIntroductionLessons(
    stage,
    [],
    layout,
    random,
  );
  const drillLessons = buildDrillLessons(stage, accumulator, stage.drillCount, random);
  const wordLessons = buildWordLessons(stage, HOME_ROW_ONLY_WORDS, stage.wordCount, random);
  return {
    stage,
    lessons: [...introLessons, ...drillLessons, ...wordLessons],
    learnedAfter: accumulator,
  };
};

const buildRowStage = (stageId, learnedKeys, wordPool, layout, random) => {
  const stage = findStage(stageId);
  const { lessons: introLessons, accumulator } = buildIntroductionLessons(
    stage,
    learnedKeys,
    layout,
    random,
  );
  const drillLessons = buildDrillLessons(stage, accumulator, stage.drillCount, random);
  const wordLessons = buildWordLessons(stage, wordPool, stage.wordCount, random);
  return {
    stage,
    lessons: [...introLessons, ...drillLessons, ...wordLessons],
    learnedAfter: accumulator,
  };
};

const buildAllLettersStage = (layout, random) => {
  const stage = findStage(STAGE_ALL_LETTERS);
  const drillLessons = buildDrillLessons(stage, layout.allLetterKeys, stage.drillCount, random);
  const wordLessons = buildWordLessons(stage, COMMON_WORDS_INTERMEDIATE, stage.wordCount, random);
  return { stage, lessons: [...drillLessons, ...wordLessons] };
};

const buildCapitalsStage = (random) => {
  const stage = findStage(STAGE_CAPITALS);
  const lessons = [];
  const targetLength = TARGET_LENGTH_BY_STAGE[stage.id];
  const allCapitalNames = CAPITAL_WORD_GROUPS.flat();

  for (let index = 0; index < stage.lessonCount; index += 1) {
    const useNamesOnly = index < 10;
    const useAdvancedMix = index >= 25;
    let content;
    if (useNamesOnly) {
      content = generateWordSequence(allCapitalNames, targetLength, random);
    } else if (useAdvancedMix) {
      content = generateCapitalDrill(COMMON_WORDS_ADVANCED, allCapitalNames, targetLength, random);
    } else {
      content = generateCapitalDrill(COMMON_WORDS_INTERMEDIATE, allCapitalNames, targetLength, random);
    }
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.capitals",
      titleArgs: { number: index + 1 },
      content,
      newKeys: index === 0 ? ["Shift"] : [],
    });
  }
  return { stage, lessons };
};

const buildNumbersStage = (layout, random) => {
  const stage = findStage(STAGE_NUMBERS);
  const { lessons: introLessons, accumulator } = buildIntroductionLessons(
    stage,
    [],
    layout,
    random,
  );
  const drillLessons = buildDrillLessons(stage, accumulator, stage.drillCount, random);
  const lessons = [...introLessons, ...drillLessons];
  for (let index = 0; index < stage.wordCount; index += 1) {
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.numberPatterns",
      titleArgs: { number: index + 1 },
      content: generateWordSequence(NUMBER_PATTERNS, TARGET_LENGTH_BY_STAGE[stage.id], random),
      newKeys: [],
    });
  }
  return { stage, lessons };
};

const buildSymbolsStage = (random) => {
  const stage = findStage(STAGE_SYMBOLS);
  const lessons = [];
  for (let index = 0; index < stage.lessonCount; index += 1) {
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.symbols",
      titleArgs: { number: index + 1 },
      content: generateWordSequence(SYMBOL_PATTERNS, TARGET_LENGTH_BY_STAGE[stage.id], random),
      newKeys: index === 0 ? [".", ",", "?", "!", ";", ":"] : [],
    });
  }
  return { stage, lessons };
};

const buildBigramsStage = (random) => {
  const stage = findStage(STAGE_BIGRAMS);
  const lessons = [];
  for (let index = 0; index < stage.lessonCount; index += 1) {
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.bigrams",
      titleArgs: { number: index + 1 },
      content: generateBigramDrill(COMMON_BIGRAMS, TARGET_LENGTH_BY_STAGE[stage.id], random),
      newKeys: [],
    });
  }
  return { stage, lessons };
};

const buildWordsStage = (random) => {
  const stage = findStage(STAGE_WORDS);
  const targetLength = TARGET_LENGTH_BY_STAGE[stage.id];
  const lessons = [];
  for (let index = 0; index < stage.lessonCount; index += 1) {
    let pool;
    if (index < 20) pool = COMMON_WORDS_BASIC;
    else if (index < 45) pool = COMMON_WORDS_INTERMEDIATE;
    else pool = COMMON_WORDS_ADVANCED;
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.words",
      titleArgs: { number: index + 1 },
      content: generateWordSequence(pool, targetLength, random),
      newKeys: [],
    });
  }
  return { stage, lessons };
};

const buildPhrasesStage = (random) => {
  const stage = findStage(STAGE_PHRASES);
  const targetLength = TARGET_LENGTH_BY_STAGE[stage.id];
  const lessons = [];
  for (let index = 0; index < stage.lessonCount; index += 1) {
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.phrases",
      titleArgs: { number: index + 1 },
      content: generateWordSequence(COMMON_PHRASES, targetLength, random),
      newKeys: [],
    });
  }
  return { stage, lessons };
};

const buildSentencesStage = (random) => {
  const stage = findStage(STAGE_SENTENCES);
  const lessons = [];
  for (let index = 0; index < stage.lessonCount; index += 1) {
    const sentence = SENTENCES_LITERARY[index % SENTENCES_LITERARY.length];
    const next = SENTENCES_LITERARY[(index + 1) % SENTENCES_LITERARY.length];
    const content = `${sentence} ${next}`;
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.sentence",
      titleArgs: { number: index + 1 },
      content,
      newKeys: [],
    });
  }
  return { stage, lessons };
};

const buildParagraphsStage = (random) => {
  const stage = findStage(STAGE_PARAGRAPHS);
  const lessons = [];
  for (let index = 0; index < stage.lessonCount; index += 1) {
    const paragraph = PARAGRAPHS_LITERARY[index % PARAGRAPHS_LITERARY.length];
    lessons.push({
      stageId: stage.id,
      titleKey: "lesson.paragraph",
      titleArgs: { number: index + 1 },
      content: paragraph,
      newKeys: [],
    });
  }
  return { stage, lessons };
};

const annotateLessons = (lessons, startNumber) => {
  return lessons.map((lesson, index) => {
    const number = startNumber + index;
    const targetMetrics = TARGET_METRICS_BY_STAGE[lesson.stageId];
    return {
      ...lesson,
      id: number,
      number,
      targetWpm: targetMetrics.wpm,
      targetAccuracy: targetMetrics.accuracy,
    };
  });
};

const resolveLayout = (layoutOrId) => {
  if (layoutOrId && typeof layoutOrId === "object" && typeof layoutOrId.introductionGroupsFor === "function") {
    return layoutOrId;
  }
  return getKeyboardLayout(layoutOrId ?? DEFAULT_KEYBOARD_LAYOUT_ID);
};

export const buildCurriculum = ({ layout, seed = DEFAULT_CURRICULUM_SEED } = {}) => {
  const random = createRandom(seed);
  const activeLayout = resolveLayout(layout);
  const groupedLessons = [];

  const home = buildHomeRowStage(activeLayout, random);
  groupedLessons.push(home);

  const top = buildRowStage(STAGE_TOP_ROW, home.learnedAfter, COMMON_WORDS_BASIC, activeLayout, random);
  groupedLessons.push(top);

  const bottom = buildRowStage(STAGE_BOTTOM_ROW, top.learnedAfter, COMMON_WORDS_INTERMEDIATE, activeLayout, random);
  groupedLessons.push(bottom);

  groupedLessons.push(buildAllLettersStage(activeLayout, random));
  groupedLessons.push(buildCapitalsStage(random));
  groupedLessons.push(buildNumbersStage(activeLayout, random));
  groupedLessons.push(buildSymbolsStage(random));
  groupedLessons.push(buildBigramsStage(random));
  groupedLessons.push(buildWordsStage(random));
  groupedLessons.push(buildPhrasesStage(random));
  groupedLessons.push(buildSentencesStage(random));
  groupedLessons.push(buildParagraphsStage(random));

  let runningNumber = 1;
  const stages = groupedLessons.map(({ stage, lessons }) => {
    const annotated = annotateLessons(lessons, runningNumber);
    runningNumber += annotated.length;
    return {
      id: stage.id,
      titleKey: stage.titleKey,
      descriptionKey: stage.descriptionKey,
      lessons: annotated,
    };
  });

  const flatLessons = stages.flatMap((stage) => stage.lessons);

  return {
    stages,
    lessons: flatLessons,
    totalLessons: flatLessons.length,
    layoutId: activeLayout.id,
  };
};
