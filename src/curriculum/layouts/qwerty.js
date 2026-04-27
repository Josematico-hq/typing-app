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

export const qwertyLayout = new KeyboardLayout({
  id: "qwerty",
  labelKey: "settings.keyboard.layout.qwerty",
  rows: [
    STANDARD_NUMBER_ROW,
    buildLetterRow(
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "{", "}"],
    ),
    buildLetterRow(
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L", ":", '"'],
    ),
    buildLetterRow(
      ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
      ["Z", "X", "C", "V", "B", "N", "M", "<", ">", "?"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["f", "j"],
      ["d", "k"],
      ["s", "l"],
      ["a", ";"],
      ["g", "h"],
    ],
    [STAGE_TOP_ROW]: [
      ["e", "i"],
      ["r", "u"],
      ["t", "y"],
      ["w", "o"],
      ["q", "p"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["v", "m"],
      ["c", "n"],
      ["x", "b"],
      ["z", "/"],
      [",", "."],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
