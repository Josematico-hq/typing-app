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

export const ukLayout = new KeyboardLayout({
  id: "uk",
  labelKey: "settings.keyboard.layout.uk",
  rows: [
    buildNumberRow(
      ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
      ["¬", "!", '"', "£", "$", "%", "^", "&", "*", "(", ")", "_", "+"],
    ),
    buildLetterRow(
      ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "{", "}"],
    ),
    buildLetterRow(
      ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L", ":", "@"],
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
