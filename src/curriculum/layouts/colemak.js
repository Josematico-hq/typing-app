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

export const colemakLayout = new KeyboardLayout({
  id: "colemak",
  labelKey: "settings.keyboard.layout.colemak",
  rows: [
    STANDARD_NUMBER_ROW,
    buildLetterRow(
      ["q", "w", "f", "p", "g", "j", "l", "u", "y", ";", "[", "]"],
      ["Q", "W", "F", "P", "G", "J", "L", "U", "Y", ":", "{", "}"],
    ),
    buildLetterRow(
      ["a", "r", "s", "t", "d", "h", "n", "e", "i", "o", "'"],
      ["A", "R", "S", "T", "D", "H", "N", "E", "I", "O", '"'],
    ),
    buildLetterRow(
      ["z", "x", "c", "v", "b", "k", "m", ",", ".", "/"],
      ["Z", "X", "C", "V", "B", "K", "M", "<", ">", "?"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["t", "n"],
      ["s", "e"],
      ["r", "i"],
      ["a", "o"],
      ["d", "h"],
    ],
    [STAGE_TOP_ROW]: [
      ["p", "l"],
      ["f", "u"],
      ["w", "y"],
      ["q", ";"],
      ["g", "j"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["v", "m"],
      ["c", ","],
      ["x", "."],
      ["z", "/"],
      ["b", "k"],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
