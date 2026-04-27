import { KeyboardLayout } from "../keyboard-layout.js";
import {
  STAGE_HOME_ROW,
  STAGE_TOP_ROW,
  STAGE_BOTTOM_ROW,
  STAGE_NUMBERS,
} from "../stages.js";
import {
  buildLetterRow,
  buildNumberRow,
  buildSpaceRow,
  STANDARD_NUMBER_INTRODUCTION_GROUPS,
} from "./layoutHelpers.js";

export const dvorakLayout = new KeyboardLayout({
  id: "dvorak",
  labelKey: "settings.keyboard.layout.dvorak",
  rows: [
    buildNumberRow(
      ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "[", "]"],
      ["~", "!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "{", "}"],
    ),
    buildLetterRow(
      ["'", ",", ".", "p", "y", "f", "g", "c", "r", "l", "/", "="],
      ['"', "<", ">", "P", "Y", "F", "G", "C", "R", "L", "?", "+"],
    ),
    buildLetterRow(
      ["a", "o", "e", "u", "i", "d", "h", "t", "n", "s", "-"],
      ["A", "O", "E", "U", "I", "D", "H", "T", "N", "S", "_"],
    ),
    buildLetterRow(
      [";", "q", "j", "k", "x", "b", "m", "w", "v", "z"],
      [":", "Q", "J", "K", "X", "B", "M", "W", "V", "Z"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["u", "h"],
      ["e", "t"],
      ["o", "n"],
      ["a", "s"],
      ["i", "d"],
    ],
    [STAGE_TOP_ROW]: [
      ["p", "g"],
      [".", "c"],
      [",", "r"],
      ["'", "l"],
      ["y", "f"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["k", "m"],
      ["j", "w"],
      ["q", "v"],
      [";", "z"],
      ["x", "b"],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
