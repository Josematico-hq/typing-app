import {
  FINGER_LEFT_PINKY,
  FINGER_LEFT_RING,
  FINGER_LEFT_MIDDLE,
  FINGER_LEFT_INDEX,
  FINGER_RIGHT_INDEX,
  FINGER_RIGHT_MIDDLE,
  FINGER_RIGHT_RING,
  FINGER_RIGHT_PINKY,
  FINGER_THUMB,
} from "../keyboard-layout.js";

const FINGER_BY_NUMBER_ROW_POSITION = [
  FINGER_LEFT_PINKY,
  FINGER_LEFT_PINKY,
  FINGER_LEFT_RING,
  FINGER_LEFT_MIDDLE,
  FINGER_LEFT_INDEX,
  FINGER_LEFT_INDEX,
  FINGER_RIGHT_INDEX,
  FINGER_RIGHT_INDEX,
  FINGER_RIGHT_MIDDLE,
  FINGER_RIGHT_RING,
  FINGER_RIGHT_PINKY,
  FINGER_RIGHT_PINKY,
  FINGER_RIGHT_PINKY,
];

const FINGER_BY_LETTER_ROW_POSITION = [
  FINGER_LEFT_PINKY,
  FINGER_LEFT_RING,
  FINGER_LEFT_MIDDLE,
  FINGER_LEFT_INDEX,
  FINGER_LEFT_INDEX,
  FINGER_RIGHT_INDEX,
  FINGER_RIGHT_INDEX,
  FINGER_RIGHT_MIDDLE,
  FINGER_RIGHT_RING,
  FINGER_RIGHT_PINKY,
  FINGER_RIGHT_PINKY,
  FINGER_RIGHT_PINKY,
];

const buildKeyDefinition = (key, shift, finger) => ({
  key,
  shift: shift ?? key,
  finger,
});

const buildRow = (keys, shifts, fingerByPosition) =>
  keys.map((key, index) =>
    buildKeyDefinition(key, shifts[index], fingerByPosition[index]),
  );

export const buildNumberRow = (keys, shifts) =>
  buildRow(keys, shifts, FINGER_BY_NUMBER_ROW_POSITION);

export const buildLetterRow = (keys, shifts) =>
  buildRow(keys, shifts, FINGER_BY_LETTER_ROW_POSITION);

export const buildSpaceRow = () => [buildKeyDefinition(" ", " ", FINGER_THUMB)];

export const STANDARD_NUMBER_ROW = buildNumberRow(
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  ["~", "!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "_", "+"],
);

export const STANDARD_NUMBER_INTRODUCTION_GROUPS = [
  ["4", "7"],
  ["3", "8"],
  ["2", "9"],
  ["1", "0"],
  ["5", "6"],
];
