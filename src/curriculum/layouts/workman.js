import { KeyboardLayout } from "../keyboard-layout.js";
import {
  STAGE_HOME_ROW,
  STAGE_TOP_ROW,
  STAGE_BOTTOM_ROW,
  STAGE_NUMBERS,
} from "../stages.js";
import {
  buildLetterRow,
  buildSpaceRow,
  STANDARD_NUMBER_ROW,
  STANDARD_NUMBER_INTRODUCTION_GROUPS,
} from "./layoutHelpers.js";

export const workmanLayout = new KeyboardLayout({
  id: "workman",
  labelKey: "settings.keyboard.layout.workman",
  rows: [
    STANDARD_NUMBER_ROW,
    buildLetterRow(
      ["q", "d", "r", "w", "b", "j", "f", "u", "p", ";", "[", "]"],
      ["Q", "D", "R", "W", "B", "J", "F", "U", "P", ":", "{", "}"],
    ),
    buildLetterRow(
      ["a", "s", "h", "t", "g", "y", "n", "e", "o", "i", "'"],
      ["A", "S", "H", "T", "G", "Y", "N", "E", "O", "I", '"'],
    ),
    buildLetterRow(
      ["z", "x", "m", "c", "v", "k", "l", ",", ".", "/"],
      ["Z", "X", "M", "C", "V", "K", "L", "<", ">", "?"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["t", "n"],
      ["h", "e"],
      ["s", "o"],
      ["a", "i"],
      ["g", "y"],
    ],
    [STAGE_TOP_ROW]: [
      ["w", "f"],
      ["r", "u"],
      ["d", "p"],
      ["q", ";"],
      ["b", "j"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["c", "l"],
      ["m", ","],
      ["x", "."],
      ["z", "/"],
      ["v", "k"],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
