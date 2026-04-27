import { en } from "./locales/en.js";
import { es } from "./locales/es.js";

const LOCALES = { en, es };
const FALLBACK_LOCALE = "en";

const interpolate = (template, args) => {
  if (!args) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return key in args ? String(args[key]) : match;
  });
};

export class I18n {
  #locale;

  constructor(locale = FALLBACK_LOCALE) {
    this.#locale = locale in LOCALES ? locale : FALLBACK_LOCALE;
  }

  get locale() {
    return this.#locale;
  }

  setLocale(locale) {
    if (locale in LOCALES) this.#locale = locale;
  }

  translate(key, args) {
    const dictionary = LOCALES[this.#locale];
    const fallbackDictionary = LOCALES[FALLBACK_LOCALE];
    const template = dictionary[key] ?? fallbackDictionary[key] ?? key;
    return interpolate(template, args);
  }
}
