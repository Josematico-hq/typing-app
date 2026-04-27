import {
  DEFAULT_SOUND_PROFILE_ID,
  normalizeSoundProfileId,
} from "../audio/profiles/index.js";
import {
  DEFAULT_KEYBOARD_LAYOUT_ID,
  normalizeKeyboardLayoutId,
} from "../curriculum/layouts/index.js";

const STORAGE_KEY = "typing-tutorial:state:v1";
const EXPORT_FORMAT = "typing-tutorial-progress";
const EXPORT_VERSION = 1;

const VOLUME_MIN = 0;
const VOLUME_MAX = 1;
const DEFAULT_VOLUME = 0.85;

const DEFAULT_STATE = {
  currentLessonId: 1,
  completedLessonIds: [],
  bestStatsByLesson: {},
  preferences: {
    theme: "dark",
    soundEnabled: true,
    locale: "en",
    soundProfile: DEFAULT_SOUND_PROFILE_ID,
    soundVolume: DEFAULT_VOLUME,
    keyboardLayout: DEFAULT_KEYBOARD_LAYOUT_ID,
  },
};

const cloneState = (state) => JSON.parse(JSON.stringify(state));

const clampVolume = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return DEFAULT_VOLUME;
  return Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, numeric));
};

const sanitizePreferences = (preferences) => ({
  ...preferences,
  soundProfile: normalizeSoundProfileId(preferences.soundProfile),
  soundVolume: clampVolume(preferences.soundVolume),
  keyboardLayout: normalizeKeyboardLayoutId(preferences.keyboardLayout),
});

const mergePreferences = (loaded) =>
  sanitizePreferences({
    ...DEFAULT_STATE.preferences,
    ...(loaded?.preferences ?? {}),
  });

const mergeState = (loaded) => ({
  ...DEFAULT_STATE,
  ...loaded,
  preferences: mergePreferences(loaded),
});

const isPlainObject = (value) => {
  return value !== null && typeof value === "object" && !Array.isArray(value);
};

const isNewBestStats = (candidate, previous) => {
  if (!previous) return true;
  const matchesOrBeatsBoth =
    candidate.wpm >= previous.wpm && candidate.accuracy >= previous.accuracy;
  const beatsAtLeastOne =
    candidate.wpm > previous.wpm || candidate.accuracy > previous.accuracy;
  return matchesOrBeatsBoth && beatsAtLeastOne;
};

const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

const hasValidStateShape = (state) => {
  if (state.completedLessonIds !== undefined && !Array.isArray(state.completedLessonIds)) {
    return false;
  }
  if (state.bestStatsByLesson !== undefined && !isPlainObject(state.bestStatsByLesson)) {
    return false;
  }
  if (state.preferences !== undefined && !isPlainObject(state.preferences)) {
    return false;
  }
  if (state.currentLessonId !== undefined && !isPositiveInteger(state.currentLessonId)) {
    return false;
  }
  return true;
};

const isValidImportPayload = (payload) => {
  if (!isPlainObject(payload)) return false;
  if (payload.format !== EXPORT_FORMAT) return false;
  if (payload.version !== EXPORT_VERSION) return false;
  if (!isPlainObject(payload.state)) return false;
  return hasValidStateShape(payload.state);
};

export class Storage {
  #state;

  constructor() {
    this.#state = this.#load();
  }

  #load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneState(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return mergeState(parsed);
    } catch {
      return cloneState(DEFAULT_STATE);
    }
  }

  #persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.#state));
    } catch {
      /* storage quota errors are non-fatal */
    }
  }

  getState() {
    return cloneState(this.#state);
  }

  getCurrentLessonId() {
    return this.#state.currentLessonId;
  }

  setCurrentLessonId(lessonId) {
    this.#state.currentLessonId = lessonId;
    this.#persist();
  }

  markLessonCompleted(lessonId, stats) {
    if (!this.#state.completedLessonIds.includes(lessonId)) {
      this.#state.completedLessonIds.push(lessonId);
    }
    const previousBest = this.#state.bestStatsByLesson[lessonId];
    if (isNewBestStats(stats, previousBest)) {
      this.#state.bestStatsByLesson[lessonId] = stats;
    }
    this.#persist();
  }

  getPreferences() {
    return { ...this.#state.preferences };
  }

  updatePreferences(updates) {
    this.#state.preferences = sanitizePreferences({
      ...this.#state.preferences,
      ...updates,
    });
    this.#persist();
  }

  buildExportPayload() {
    return {
      format: EXPORT_FORMAT,
      version: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      state: cloneState(this.#state),
    };
  }

  importPayload(payload) {
    if (!isValidImportPayload(payload)) return false;
    this.#state = mergeState(payload.state);
    this.#persist();
    return true;
  }
}
