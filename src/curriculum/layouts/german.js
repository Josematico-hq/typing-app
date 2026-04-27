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

export const germanLayout = new KeyboardLayout({
  id: "german",
  labelKey: "settings.keyboard.layout.german",
  rows: [
    buildNumberRow(
      ["^", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "ß", "´"],
      ["°", "!", '"', "§", "$", "%", "&", "/", "(", ")", "=", "?", "`"],
    ),
    buildLetterRow(
      ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü", "+"],
      ["Q", "W", "E", "R", "T", "Z", "U", "I", "O", "P", "Ü", "*"],
    ),
    buildLetterRow(
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
    ),
    buildLetterRow(
      ["y", "x", "c", "v", "b", "n", "m", ",", ".", "-"],
      ["Y", "X", "C", "V", "B", "N", "M", ";", ":", "_"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["f", "j"],
      ["d", "k"],
      ["s", "l"],
      ["a", "ö"],
      ["g", "h"],
    ],
    [STAGE_TOP_ROW]: [
      ["e", "i"],
      ["r", "u"],
      ["t", "z"],
      ["w", "o"],
      ["q", "p"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["v", "m"],
      ["c", "n"],
      ["x", "b"],
      ["y", "-"],
      [",", "."],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
