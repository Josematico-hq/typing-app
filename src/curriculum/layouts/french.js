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

export const frenchLayout = new KeyboardLayout({
  id: "french",
  labelKey: "settings.keyboard.layout.french",
  rows: [
    buildNumberRow(
      ["²", "&", "é", '"', "'", "(", "-", "è", "_", "ç", "à", ")", "="],
      ["²", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "°", "+"],
    ),
    buildLetterRow(
      ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p", "^", "$"],
      ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P", "¨", "£"],
    ),
    buildLetterRow(
      ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m", "ù", "*"],
      ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M", "%", "µ"],
    ),
    buildLetterRow(
      ["w", "x", "c", "v", "b", "n", ",", ";", ":", "!"],
      ["W", "X", "C", "V", "B", "N", "?", ".", "/", "§"],
    ),
    buildSpaceRow(),
  ],
  introductionGroups: {
    [STAGE_HOME_ROW]: [
      ["f", "j"],
      ["d", "k"],
      ["s", "l"],
      ["q", "m"],
      ["g", "h"],
    ],
    [STAGE_TOP_ROW]: [
      ["e", "i"],
      ["r", "u"],
      ["t", "y"],
      ["z", "o"],
      ["a", "p"],
    ],
    [STAGE_BOTTOM_ROW]: [
      ["v", ","],
      ["c", ";"],
      ["x", ":"],
      ["w", "!"],
      ["b", "n"],
    ],
    [STAGE_NUMBERS]: STANDARD_NUMBER_INTRODUCTION_GROUPS,
  },
});
