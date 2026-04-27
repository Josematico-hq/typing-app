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

export const colemakDhLayout = new KeyboardLayout({
  id: "colemakDh",
  labelKey: "settings.keyboard.layout.colemakDh",
  rows: [
    STANDARD_NUMBER_ROW,
    buildLetterRow(
      ["q", "w", "f", "p", "b", "j", "l", "u", "y", ";", "[", "]"],
      ["Q", "W", "F", "P", "B", "J", "L", "U", "Y", ":", "{", "}"],
    ),
    buildLetterRow(
      ["a", "r", "s", "t", "g", "m", "n", "e", "i", "o", "'"],
      ["A", "R", "S", "T", "G", "M", "N", "E", "I", "O", '"'],
    ),
    buildLetterRow(
      ["z", "x", "c", "d", "v", "k", "h", ",", ".", "/"],
      ["Z", "X", "C", "D", "V", "K", "H", "<", ">", "?"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["t", "n"],
      ["s", "e"],
      ["r", "i"],
      ["a", "o"],
      ["g", "m"],
    ],
    [STAGE_TOP_ROW]: [
      ["p", "l"],
      ["f", "u"],
      ["w", "y"],
      ["q", ";"],
      ["b", "j"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["d", "h"],
      ["c", ","],
      ["x", "."],
      ["z", "/"],
      ["v", "k"],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
