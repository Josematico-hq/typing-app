import { qwertyLayout } from "./qwerty.js";
import { usIntlLayout } from "./usIntl.js";
import { ukLayout } from "./uk.js";
import { spanishLayout } from "./spanish.js";
import { frenchLayout } from "./french.js";
import { germanLayout } from "./german.js";
import { dvorakLayout } from "./dvorak.js";
import { colemakLayout } from "./colemak.js";
import { colemakDhLayout } from "./colemakDh.js";
import { workmanLayout } from "./workman.js";

const REGISTERED_LAYOUTS = [
  qwertyLayout,
  usIntlLayout,
  ukLayout,
  spanishLayout,
  frenchLayout,
  germanLayout,
  dvorakLayout,
  colemakLayout,
  colemakDhLayout,
  workmanLayout,
];

const layoutsById = new Map(REGISTERED_LAYOUTS.map((layout) => [layout.id, layout]));

export const DEFAULT_KEYBOARD_LAYOUT_ID = qwertyLayout.id;

export const KEYBOARD_LAYOUT_DEFINITIONS = REGISTERED_LAYOUTS.map((layout) => ({
  id: layout.id,
  labelKey: layout.labelKey,
}));

export const isKnownKeyboardLayoutId = (id) => layoutsById.has(id);

export const normalizeKeyboardLayoutId = (id) =>
  isKnownKeyboardLayoutId(id) ? id : DEFAULT_KEYBOARD_LAYOUT_ID;

export const getKeyboardLayout = (id) =>
  layoutsById.get(normalizeKeyboardLayoutId(id));
