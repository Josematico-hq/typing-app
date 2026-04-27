import { APP_EVENTS, EventBus } from "../core/EventBus.js";
import {
  CHARACTER_STATE_CORRECT,
  CHARACTER_STATE_INCORRECT,
  TypingSession,
} from "../core/TypingSession.js";
import { TestSession } from "../core/TestSession.js";
import { Storage } from "../core/Storage.js";
import { SoundEngine } from "../audio/SoundEngine.js";
import { I18n } from "../i18n/I18n.js";
import {
  KEYBOARD_LAYOUT_DEFINITIONS,
  buildCurriculum,
  getKeyboardLayout,
} from "../curriculum/index.js";
import { TestTextSource } from "../curriculum/testCorpus.js";

import { TypingView } from "../ui/TypingView.js";
import { KeyboardView } from "../ui/KeyboardView.js";
import { StatsView } from "../ui/StatsView.js";
import { LessonMetaView } from "../ui/LessonMetaView.js";
import { LessonsModalView } from "../ui/LessonsModalView.js";
import { SettingsModalView } from "../ui/SettingsModalView.js";
import { TestSetupModalView } from "../ui/TestSetupModalView.js";
import { TestStatusView } from "../ui/TestStatusView.js";
import { TestResultsView } from "../ui/TestResultsView.js";
import { CompletionView } from "../ui/CompletionView.js";
import { I18nBinder } from "../ui/I18nBinder.js";
import { queryRequired } from "../ui/dom.js";
import { SOUND_PROFILE_DEFINITIONS } from "../audio/profiles/index.js";

const STATS_TICK_INTERVAL_MS = 250;
const TEST_TICK_INTERVAL_MS = 200;
const EXPORT_FILENAME_PREFIX = "typing-tutorial-progress";

const MODE_LESSON = "lesson";
const MODE_TEST = "test";

const TEST_LESSON_ID = -1;
const TEST_LESSON_NUMBER = 0;
const TEST_LESSON_TARGET_WPM = 0;
const TEST_LESSON_TARGET_ACCURACY = 0;

const buildTestLesson = (text) => ({
  id: TEST_LESSON_ID,
  number: TEST_LESSON_NUMBER,
  content: text,
  stage: null,
  titleKey: "test.setup.title",
  titleArgs: {},
  targetWpm: TEST_LESSON_TARGET_WPM,
  targetAccuracy: TEST_LESSON_TARGET_ACCURACY,
});

const buildExportFilename = () => {
  const datestamp = new Date().toISOString().slice(0, 10);
  return `${EXPORT_FILENAME_PREFIX}-${datestamp}.json`;
};

const downloadJsonPayload = (payload, filename) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
};

const parseImportPayload = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const findLessonById = (curriculum, lessonId) => {
  return curriculum.lessons.find((lesson) => lesson.id === lessonId) ?? curriculum.lessons[0];
};

const findNextLessonId = (curriculum, currentLessonId) => {
  const currentIndex = curriculum.lessons.findIndex((lesson) => lesson.id === currentLessonId);
  if (currentIndex === -1) return curriculum.lessons[0].id;
  const nextLesson = curriculum.lessons[currentIndex + 1];
  return nextLesson ? nextLesson.id : currentLessonId;
};

export class App {
  #eventBus = new EventBus();
  #storage = new Storage();
  #curriculum;
  #activeLayout;
  #typingSession = new TypingSession(this.#eventBus);
  #soundEngine;
  #i18n;
  #i18nBinder;
  #views = {};
  #liveStatsTimer = null;
  #testTickTimer = null;
  #mode = MODE_LESSON;
  #testSession = null;
  #testTextSource = new TestTextSource();
  #lastTestDurationSeconds = null;
  #boundHandleKeydown = (event) => this.#handleKeydown(event);

  start() {
    const preferences = this.#storage.getPreferences();
    this.#activeLayout = getKeyboardLayout(preferences.keyboardLayout);
    this.#curriculum = buildCurriculum({ layout: this.#activeLayout });
    this.#soundEngine = new SoundEngine({
      enabled: preferences.soundEnabled,
      volume: preferences.soundVolume,
      profileId: preferences.soundProfile,
    });
    this.#i18n = new I18n(preferences.locale);
    this.#i18nBinder = new I18nBinder(this.#i18n);

    this.#mountViews();
    this.#applyTheme(preferences.theme);
    this.#applyLocaleToUI(preferences.locale);
    this.#bindGlobalEvents();
    this.#bindUserActions();
    this.#subscribeToEngineEvents();

    this.#loadLesson(this.#storage.getCurrentLessonId());
    this.#views.typing.focus();
  }

  #mountViews() {
    this.#views.typing = new TypingView(queryRequired('[data-component="typing"]'));
    this.#views.keyboard = new KeyboardView(
      queryRequired('[data-component="keyboard"]'),
      this.#activeLayout,
    );
    this.#views.stats = new StatsView(queryRequired('[data-component="stats"]'));
    this.#views.lessonMeta = new LessonMetaView(queryRequired('[data-component="lesson-meta"]'));
    this.#views.completion = new CompletionView(queryRequired('[data-component="completion"]'));
    this.#views.lessonsModal = new LessonsModalView(
      queryRequired('[data-component="lessons-modal"]'),
      { onLessonSelect: (lessonId) => this.#loadLesson(lessonId) },
    );
    this.#views.settingsModal = new SettingsModalView(
      queryRequired('[data-component="settings-modal"]'),
      {
        onProfileChange: (profileId) => this.#changeSoundProfile(profileId),
        onVolumeChange: (volume) => this.#changeSoundVolume(volume),
        onLayoutChange: (layoutId) => this.#changeKeyboardLayout(layoutId),
      },
    );
    this.#views.testSetupModal = new TestSetupModalView(
      queryRequired('[data-component="test-setup-modal"]'),
      { onStart: ({ durationSeconds }) => this.#startTest({ durationSeconds }) },
    );
    this.#views.testStatus = new TestStatusView(queryRequired('[data-component="test-status"]'));
    this.#views.testResults = new TestResultsView(queryRequired('[data-component="test-results"]'));
  }

  #bindGlobalEvents() {
    document.addEventListener("keydown", this.#boundHandleKeydown);
    window.addEventListener("focus", () => this.#views.typing.focus());
  }

  #bindUserActions() {
    document.addEventListener("click", (event) => {
      const actionElement = event.target.closest("[data-action]");
      if (!actionElement) return;
      this.#dispatchAction(actionElement.dataset.action, actionElement);
    });

    const localeSelect = document.querySelector('[data-action="set-locale"]');
    if (localeSelect) {
      localeSelect.value = this.#i18n.locale;
      localeSelect.addEventListener("change", (event) => {
        this.#changeLocale(event.target.value);
      });
    }

    const importInput = document.querySelector('[data-component="import-file-input"]');
    if (importInput) {
      importInput.addEventListener("change", (event) => {
        this.#handleImportFileSelected(event.target);
      });
    }
  }

  #dispatchAction(action, element) {
    switch (action) {
      case "open-lessons":
        this.#openLessons();
        break;
      case "close-lessons":
        this.#views.lessonsModal.close();
        break;
      case "open-settings":
        this.#openSettings();
        break;
      case "close-settings":
        this.#views.settingsModal.close();
        break;
      case "toggle-sound":
        this.#toggleSound(element);
        break;
      case "toggle-theme":
        this.#toggleTheme();
        break;
      case "retry-lesson":
        this.#retryLesson();
        break;
      case "next-lesson":
        this.#advanceToNextLesson();
        break;
      case "export-progress":
        this.#exportProgress();
        break;
      case "import-progress":
        this.#triggerImport();
        break;
      case "open-test-setup":
        this.#openTestSetup();
        break;
      case "close-test-setup":
        this.#views.testSetupModal.close();
        break;
      case "stop-test":
        this.#endTest({ playCompletion: false });
        break;
      case "restart-test":
        this.#restartTest();
        break;
      case "dismiss-test-results":
        this.#dismissTestResults();
        break;
      default:
        break;
    }
  }

  #subscribeToEngineEvents() {
    this.#eventBus.on(APP_EVENTS.LESSON_PROGRESS, ({ snapshot }) => {
      if (this.#isInTestMode()) {
        this.#views.stats.render(this.#testSession.snapshot());
      } else {
        this.#views.lessonMeta.updateProgress(snapshot.progress);
        this.#views.stats.render(snapshot.stats);
      }
      this.#views.typing.updateCharacters(
        this.#typingSession.characterStates,
        this.#typingSession.cursor,
        this.#typingSession.lesson.content,
      );
      this.#views.keyboard.highlightTarget(this.#typingSession.expectedNextCharacter());
    });

    this.#eventBus.on(APP_EVENTS.CHARACTER_CORRECT, ({ index, character }) => {
      this.#views.typing.popCharacterAt(index);
      this.#views.keyboard.pressKey(character);
      this.#soundEngine.playKeyPress();
      if (this.#isInTestMode()) this.#testSession.recordCorrect();
    });

    this.#eventBus.on(APP_EVENTS.CHARACTER_INCORRECT, ({ index, received }) => {
      this.#views.typing.bumpCharacterAt(index);
      this.#views.keyboard.pressKey(received);
      this.#soundEngine.playError();
      if (this.#isInTestMode()) this.#testSession.recordIncorrect();
    });

    this.#eventBus.on(APP_EVENTS.CHARACTER_UNDONE, ({ previousState }) => {
      if (!this.#isInTestMode()) return;
      if (previousState === CHARACTER_STATE_CORRECT) this.#testSession.undoCorrect();
      else if (previousState === CHARACTER_STATE_INCORRECT) this.#testSession.undoIncorrect();
    });

    this.#eventBus.on(APP_EVENTS.LESSON_COMPLETED, ({ lesson, snapshot }) => {
      if (this.#isInTestMode()) {
        this.#testSession.noteTextCompleted();
        this.#loadNextTestText();
        return;
      }
      this.#stopStatsTicker();
      this.#storage.markLessonCompleted(lesson.id, snapshot.stats);
      this.#views.completion.show(snapshot, this.#i18n);
      this.#soundEngine.playCompletion();
    });

    this.#eventBus.on(APP_EVENTS.LESSON_STARTED, ({ lesson, snapshot }) => {
      if (!this.#isInTestMode()) {
        this.#views.lessonMeta.renderLesson(lesson, this.#curriculum.totalLessons, this.#i18n);
        this.#views.lessonMeta.updateProgress(snapshot.progress);
      }
      this.#views.stats.render(this.#isInTestMode() ? this.#testSession.snapshot() : snapshot.stats);
      this.#views.typing.renderLesson(lesson);
      this.#views.keyboard.highlightTarget(lesson.content[0]);
    });
  }

  #isInTestMode() {
    return this.#mode === MODE_TEST && this.#testSession !== null;
  }

  #handleKeydown(event) {
    if (this.#isInsideFormControl(event.target)) return;

    if (this.#views.testResults.isOpen()) {
      this.#handleTestResultsKey(event);
      return;
    }

    if (this.#views.lessonsModal.isOpen()) return;
    if (this.#views.settingsModal.isOpen()) return;
    if (this.#views.testSetupModal.isOpen()) return;

    if (this.#isShortcutOpenLessons(event)) {
      event.preventDefault();
      this.#openLessons();
      return;
    }

    if (this.#hasUnhandledModifier(event)) return;

    if (this.#typingSession.isCompleted) {
      this.#handleCompletionKey(event);
      return;
    }

    if (event.key === "Escape" || event.key === "Tab") return;

    if (
      event.key === " " ||
      event.key === "Enter" ||
      event.key === "Backspace" ||
      event.key.length === 1
    ) {
      event.preventDefault();
    }

    this.#views.typing.setIdle(false);
    this.#startStatsTickerIfNeeded();
    this.#typingSession.handleKey(event.key);
  }

  #handleTestResultsKey(event) {
    if (event.key === "Enter" || event.key === " " || event.key === "Escape") {
      event.preventDefault();
      this.#dismissTestResults();
      return;
    }
    if (event.key === "Backspace" || event.key.toLowerCase() === "r") {
      event.preventDefault();
      this.#restartTest();
    }
  }

  #handleCompletionKey(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.#advanceToNextLesson();
      return;
    }
    if (event.key === "Backspace" || event.key.toLowerCase() === "r") {
      event.preventDefault();
      this.#retryLesson();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      this.#views.completion.hide();
    }
  }

  #isInsideFormControl(target) {
    return (
      target instanceof HTMLInputElement ||
      target instanceof HTMLSelectElement ||
      target instanceof HTMLTextAreaElement
    );
  }

  #hasUnhandledModifier(event) {
    return event.metaKey || event.ctrlKey || event.altKey;
  }

  #isShortcutOpenLessons(event) {
    const isCommandLike = event.metaKey || event.ctrlKey;
    return isCommandLike && event.key.toLowerCase() === "l";
  }

  #startStatsTickerIfNeeded() {
    if (this.#isInTestMode()) return;
    if (this.#liveStatsTimer !== null) return;
    this.#liveStatsTimer = window.setInterval(() => {
      this.#views.stats.render(this.#typingSession.statistics.snapshot());
    }, STATS_TICK_INTERVAL_MS);
  }

  #stopStatsTicker() {
    if (this.#liveStatsTimer !== null) {
      window.clearInterval(this.#liveStatsTimer);
      this.#liveStatsTimer = null;
    }
  }

  #startTestTickTimer() {
    if (this.#testTickTimer !== null) return;
    this.#testTickTimer = window.setInterval(() => this.#onTestTick(), TEST_TICK_INTERVAL_MS);
  }

  #stopTestTickTimer() {
    if (this.#testTickTimer !== null) {
      window.clearInterval(this.#testTickTimer);
      this.#testTickTimer = null;
    }
  }

  #onTestTick() {
    if (!this.#testSession) return;
    const snapshot = this.#testSession.snapshot();
    this.#views.testStatus.update(snapshot, this.#i18n);
    this.#views.stats.render(snapshot);
    if (this.#testSession.hasExpired) this.#endTest({ playCompletion: true });
  }

  #loadLesson(lessonId) {
    if (this.#isInTestMode()) this.#exitTestMode();
    const lesson = findLessonById(this.#curriculum, lessonId);
    this.#storage.setCurrentLessonId(lesson.id);
    this.#views.completion.hide();
    this.#stopStatsTicker();
    this.#typingSession.loadLesson(lesson);
    this.#views.typing.focus();
  }

  #exitTestMode() {
    if (this.#testSession) this.#testSession.stop();
    this.#stopTestTickTimer();
    this.#views.testStatus.hide();
    this.#views.testResults.hide();
    this.#testSession = null;
    this.#mode = MODE_LESSON;
    this.#setLessonMetaVisible(true);
  }

  #retryLesson() {
    this.#loadLesson(this.#storage.getCurrentLessonId());
  }

  #advanceToNextLesson() {
    const nextLessonId = findNextLessonId(this.#curriculum, this.#storage.getCurrentLessonId());
    this.#loadLesson(nextLessonId);
  }

  #openLessons() {
    this.#views.lessonsModal.render(
      this.#curriculum,
      this.#storage.getCurrentLessonId(),
      this.#storage.getState().completedLessonIds,
      this.#i18n,
    );
    this.#views.lessonsModal.open();
  }

  #openSettings() {
    this.#refreshSettingsModal();
    this.#views.settingsModal.open();
  }

  #openTestSetup() {
    this.#views.testSetupModal.render(this.#i18n);
    this.#views.testSetupModal.open();
  }

  #startTest({ durationSeconds }) {
    this.#cancelInFlightTest();
    this.#views.completion.hide();
    this.#views.testResults.hide();
    this.#stopStatsTicker();
    this.#mode = MODE_TEST;
    this.#lastTestDurationSeconds = durationSeconds;
    this.#testSession = new TestSession({ durationSeconds });
    this.#testSession.start();
    this.#setLessonMetaVisible(false);
    this.#views.testStatus.show(this.#testSession.snapshot(), this.#i18n);
    this.#loadNextTestText();
    this.#startTestTickTimer();
  }

  #cancelInFlightTest() {
    if (!this.#testSession) return;
    this.#testSession.stop();
    this.#stopTestTickTimer();
    this.#testSession = null;
  }

  #endTest({ playCompletion }) {
    if (!this.#testSession) return;
    this.#testSession.stop();
    this.#stopTestTickTimer();
    const snapshot = this.#testSession.snapshot();
    this.#views.testStatus.hide();
    this.#views.stats.render(snapshot);
    this.#views.testResults.show(snapshot);
    if (playCompletion) this.#soundEngine.playCompletion();
  }

  #dismissTestResults() {
    this.#loadLesson(this.#storage.getCurrentLessonId());
  }

  #restartTest() {
    this.#views.testResults.hide();
    this.#startTest({ durationSeconds: this.#lastTestDurationSeconds });
  }

  #loadNextTestText() {
    const text = this.#testTextSource.next();
    this.#views.completion.hide();
    this.#typingSession.loadLesson(buildTestLesson(text));
    this.#views.typing.focus();
  }

  #setLessonMetaVisible(visible) {
    if (visible) this.#views.lessonMeta.show();
    else this.#views.lessonMeta.hide();
  }

  #refreshSettingsModal() {
    const preferences = this.#storage.getPreferences();
    this.#views.settingsModal.render({
      profileDefinitions: SOUND_PROFILE_DEFINITIONS,
      currentProfileId: preferences.soundProfile,
      currentVolume: preferences.soundVolume,
      layoutDefinitions: KEYBOARD_LAYOUT_DEFINITIONS,
      currentLayoutId: preferences.keyboardLayout,
      completedLessons: this.#storage.getState().completedLessonIds.length,
      totalLessons: this.#curriculum.totalLessons,
      i18n: this.#i18n,
    });
  }

  #changeKeyboardLayout(layoutId) {
    const nextLayout = getKeyboardLayout(layoutId);
    if (nextLayout.id === this.#activeLayout.id) return;
    this.#activeLayout = nextLayout;
    this.#storage.updatePreferences({ keyboardLayout: nextLayout.id });
    this.#curriculum = buildCurriculum({ layout: nextLayout });
    this.#views.keyboard.setLayout(nextLayout);
    if (this.#isInTestMode()) {
      this.#views.keyboard.highlightTarget(this.#typingSession.expectedNextCharacter());
      return;
    }
    this.#loadLesson(this.#storage.getCurrentLessonId());
  }

  #changeSoundProfile(profileId) {
    this.#soundEngine.setProfile(profileId);
    this.#storage.updatePreferences({ soundProfile: profileId });
    this.#soundEngine.playKeyPress();
  }

  #changeSoundVolume(volume) {
    this.#soundEngine.setVolume(volume);
    this.#storage.updatePreferences({ soundVolume: volume });
  }

  #toggleSound(element) {
    const next = !this.#soundEngine.isEnabled();
    this.#soundEngine.setEnabled(next);
    this.#storage.updatePreferences({ soundEnabled: next });
    element.setAttribute("aria-pressed", String(next));
    const icon = element.querySelector(".icon");
    if (icon) icon.dataset.icon = next ? "sound-on" : "sound-off";
  }

  #toggleTheme() {
    const current = document.documentElement.dataset.theme ?? "dark";
    const next = current === "dark" ? "light" : "dark";
    this.#applyTheme(next);
    this.#storage.updatePreferences({ theme: next });
  }

  #applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
  }

  #changeLocale(locale) {
    this.#i18n.setLocale(locale);
    this.#storage.updatePreferences({ locale });
    this.#applyLocaleToUI(locale);
    if (this.#views.settingsModal.isOpen()) this.#refreshSettingsModal();
    if (this.#views.testSetupModal.isOpen()) this.#views.testSetupModal.render(this.#i18n);
    if (this.#isInTestMode()) {
      this.#views.testStatus.update(this.#testSession.snapshot(), this.#i18n);
    }
    if (this.#typingSession.lesson && !this.#isInTestMode()) {
      this.#views.lessonMeta.renderLesson(
        this.#typingSession.lesson,
        this.#curriculum.totalLessons,
        this.#i18n,
      );
    }
  }

  #applyLocaleToUI(locale) {
    document.documentElement.lang = locale;
    this.#i18nBinder.apply();
  }

  #exportProgress() {
    const payload = this.#storage.buildExportPayload();
    downloadJsonPayload(payload, buildExportFilename());
  }

  #triggerImport() {
    const importInput = document.querySelector('[data-component="import-file-input"]');
    if (!importInput) return;
    importInput.value = "";
    importInput.click();
  }

  async #handleImportFileSelected(input) {
    const file = input.files?.[0];
    if (!file) return;
    if (!window.confirm(this.#i18n.translate("progress.importConfirm"))) {
      input.value = "";
      return;
    }
    try {
      const text = await readFileAsText(file);
      const payload = parseImportPayload(text);
      const imported = this.#storage.importPayload(payload);
      if (!imported) {
        window.alert(this.#i18n.translate("progress.importInvalid"));
        return;
      }
      window.location.reload();
    } catch {
      window.alert(this.#i18n.translate("progress.importInvalid"));
    } finally {
      input.value = "";
    }
  }
}
