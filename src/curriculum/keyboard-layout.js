export const ROW_NUMBER = "number";
export const ROW_TOP = "top";
export const ROW_HOME = "home";
export const ROW_BOTTOM = "bottom";
export const ROW_SPACE = "space";

export const FINGER_LEFT_PINKY = "left-pinky";
export const FINGER_LEFT_RING = "left-ring";
export const FINGER_LEFT_MIDDLE = "left-middle";
export const FINGER_LEFT_INDEX = "left-index";
export const FINGER_RIGHT_INDEX = "right-index";
export const FINGER_RIGHT_MIDDLE = "right-middle";
export const FINGER_RIGHT_RING = "right-ring";
export const FINGER_RIGHT_PINKY = "right-pinky";
export const FINGER_THUMB = "thumb";

const ROW_ID_BY_INDEX = [ROW_NUMBER, ROW_TOP, ROW_HOME, ROW_BOTTOM, ROW_SPACE];
const LETTER_KEY_PATTERN = /^\p{Letter}$/u;

const buildBaseKeyMap = (rows) => {
  const map = new Map();
  for (const row of rows) {
    for (const { key, shift } of row) {
      map.set(key, key);
      if (shift && shift !== key) map.set(shift, key);
    }
  }
  return map;
};

const buildRowKeysIndex = (rows) => {
  const result = {};
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex += 1) {
    const rowId = ROW_ID_BY_INDEX[rowIndex];
    if (!rowId) continue;
    result[rowId] = rows[rowIndex].map((definition) => definition.key);
  }
  return result;
};

const filterLetterKeys = (keys) => keys.filter((key) => LETTER_KEY_PATTERN.test(key));

export class KeyboardLayout {
  #id;
  #labelKey;
  #rows;
  #rowKeysByRowId;
  #introductionGroupsByStageId;
  #baseKeyByCharacter;
  #allLetterKeys;

  constructor({ id, labelKey, rows, introductionGroups }) {
    this.#id = id;
    this.#labelKey = labelKey;
    this.#rows = rows;
    this.#introductionGroupsByStageId = introductionGroups ?? {};
    this.#baseKeyByCharacter = buildBaseKeyMap(rows);
    this.#rowKeysByRowId = buildRowKeysIndex(rows);
    this.#allLetterKeys = this.#computeAllLetterKeys();
  }

  get id() {
    return this.#id;
  }

  get labelKey() {
    return this.#labelKey;
  }

  get visualRows() {
    return this.#rows.map((row) => row.map((definition) => definition.key));
  }

  get allLetterKeys() {
    return [...this.#allLetterKeys];
  }

  rowKeysFor(rowId) {
    return [...(this.#rowKeysByRowId[rowId] ?? [])];
  }

  introductionGroupsFor(stageId) {
    return [...(this.#introductionGroupsByStageId[stageId] ?? [])];
  }

  getBaseKey(character) {
    if (!character) return character;
    const direct = this.#baseKeyByCharacter.get(character);
    if (direct) return direct;
    const lowered = typeof character.toLowerCase === "function" ? character.toLowerCase() : character;
    return this.#baseKeyByCharacter.get(lowered) ?? character;
  }

  #computeAllLetterKeys() {
    const aggregated = [
      ...this.rowKeysFor(ROW_HOME),
      ...this.rowKeysFor(ROW_TOP),
      ...this.rowKeysFor(ROW_BOTTOM),
    ];
    return [...new Set(filterLetterKeys(aggregated))];
  }
}
