# Typing Tutorial

Progressive typing tutor: 620 procedurally generated lessons across 12 stages (home row → paragraphs), a timed/free typing test, seven kbsim mechanical-switch sound profiles plus three synth fallbacks, dark/light theming, English/Spanish UI, and JSON progress export/import. Vanilla HTML + CSS + ES-module JavaScript, no build step, no production dependencies. Static deploy to Vercel under a strict CSP.

## Commands

- Dev server: `npm start` (npx serve on :3000)
- Parse-check every JS file: `for f in $(find src -name '*.js'); do node --check "$f" || echo FAIL; done`
- Verify curriculum builds and contains ≥ 620 lessons:
  `node --input-type=module -e "import('./src/curriculum/index.js').then(({buildCurriculum}) => console.log(buildCurriculum().totalLessons))"`
- Deploy: `npx vercel`

A task is **done** when: every JS file parses, the curriculum command prints ≥ 620, and the page has been loaded in a real browser to exercise both the lesson flow and the typing test (sounds and animations only verifiable visually). There is no test runner, linter, or typecheck — these three steps are the verification contract.

## Tech Stack

- Browser-native ES modules with explicit `.js` extensions in every import
- Web Audio API + per-switch MP3 sample packs sourced from kbsim (MIT) under `audio/switches/{cream,alpaca,mxBrown,blueAlps,holyPanda,mxBlue,topre}/`. Default profile is `cream`. Three synth fallbacks (`clicky`, `soft`, `typewriter`) live in `SynthClickProfile`.
- localStorage for progress under key `typing-tutorial:state:v1` (export/import via JSON, format `typing-tutorial-progress` v1)
- Native `<dialog>` for lessons / test setup / settings modals
- CSS custom properties for tokens and theming (dark/light)
- Strict CSP enforced via `vercel.json`: `default-src 'self'`; no `unsafe-inline`, no `unsafe-eval`

## Architecture

```
index.html                       UI scaffold; data-component / data-bind / data-action / data-i18n attributes
src/main.js                      bootstrap
src/app/App.js                   orchestrator; owns the global keyboard handler and mode switching
src/core/
  TypingSession.js               per-lesson typing state; emits LESSON_STARTED / LESSON_PROGRESS / LESSON_COMPLETED / CHARACTER_CORRECT / CHARACTER_INCORRECT / CHARACTER_UNDONE
  TestSession.js                 timed-test counters (correct/incorrect/textsCompleted, hasExpired)
  Statistics.js                  per-lesson WPM/accuracy with undoCorrect/undoIncorrect for backspace
  Storage.js                     localStorage state + JSON import/export with shape validation
  EventBus.js                    tiny pub/sub used by sessions and views
  typingMath.js                  pure WPM / accuracy / time formatters
src/curriculum/
  index.js                       re-exports buildCurriculum
  stages.js                      stage definitions + lesson counts (rules)
  corpus.js                      bigrams, words, phrases, sentences, paragraphs, capital names
  generator.js                   builds 620 annotated lessons from stages + corpus
  text-generators.js             repetition / alternation / mixed / bigram / word-sequence / capital builders
  testCorpus.js                  free-mode test text source (Math.random, last-index avoidance)
  prng.js                        seeded PRNG (FNV-1a + xorshift-style) for deterministic curriculum
  keyboard-layout.js             KEYBOARD_ROWS + base-key map (shift→base) for keyboard view
src/audio/
  SoundEngine.js                 lazy AudioContext, master gain, error/completion synth, profile delegation
  randomInRange.js               one-line helper used by both audio profiles
  profiles/index.js              SOUND_PROFILE_DEFINITIONS, normalizeSoundProfileId, createSoundProfile
  profiles/SamplePackProfile.js  fetch + decodeAudioData of press-{0..4}.mp3, randomized rate + gain
  profiles/SynthClickProfile.js  legacy synth profiles (clicky / soft / typewriter)
src/i18n/
  I18n.js                        translate(key, args) with `{{token}}` interpolation
  locales/{en,es}.js             flat key dictionaries (must stay in parity)
src/ui/
  TypingView.js                  per-character span rendering, cursor + pop/bump animations, idle blur
  KeyboardView.js                static keyboard map; highlightTarget + pressKey
  StatsView.js                   live WPM/accuracy/time/errors
  LessonMetaView.js              "Lesson N / 620" + progress bar
  CompletionView.js              lesson-complete overlay (Enter/Space → next, R/Backspace → retry, Esc → dismiss)
  LessonsModalView.js            curriculum browser; clicking a chip loads that lesson
  SettingsModalView.js           sound profile + volume + progress export/import
  TestSetupModalView.js          duration picker (15/30/60/120s, free)
  TestStatusView.js              timer + texts-completed strip during a test
  TestResultsView.js             post-test overlay (R → restart, Enter/Space/Esc → dismiss)
  I18nBinder.js                  applies data-i18n / data-i18n-title / data-i18n-aria-label
  dom.js                         queryRequired, queryAll, createElement, setBindingText
src/styles/                      modular CSS; tokens.css holds the design system
audio/switches/{id}/             press-{0..4}.mp3 sample packs per switch profile
LICENSE-THIRD-PARTY.md           attribution + full license text for every third-party asset bundled in the repo
```

## Code Style

ES modules, private fields, named constants, no comments:

```javascript
const POP_DURATION_MS = 260;

export class TypingView {
  #container;
  #characterElements = [];

  popCharacterAt(index) {
    this.#playOneShotAnimation(index, "typing__char--pop", POP_DURATION_MS);
  }

  #playOneShotAnimation(index, className, durationMs) {
    const element = this.#characterElements[index];
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    setTimeout(() => element.classList.remove(className), durationMs);
  }
}
```

- Imports include `.js` extensions (`import { X } from "./foo.js"`) — browser ESM does not resolve extensionless paths.
- Private class fields (`#field`); views expose only the methods App calls.
- Name every timing / frequency / size at the top of the file — no magic numbers in function bodies.
- All visible text uses i18n: `data-i18n="key"` in HTML, `i18n.translate("key", args)` in JS. Add new keys to **both** `locales/en.js` and `locales/es.js`.
- CSS uses tokens from `src/styles/tokens.css`. Add new colors/spacings as tokens, not inline values.

## Adding lessons

1. New stage → add `STAGE_*` constant + entry in `stages.js`, a `build*Stage` function in `generator.js`, then call it from `buildCurriculum`.
2. New word/phrase pool → extend `corpus.js`; reference it from the relevant `build*Stage`.
3. New lesson title → add a key under `lesson.*` to both locales.
4. Run the curriculum verify command; the total must stay ≥ 620.

## Boundaries

- **Always**: edit JS modules; add lessons via `stages.js` / `corpus.js`; add design tokens; add i18n keys to both locales; tweak `SamplePackProfile` jitter / per-pack gain; replace samples within an existing pack (`cream`, `alpaca`, `mxBrown`, `blueAlps`, `holyPanda`, `mxBlue`, `topre`) as long as the source license is recorded in `LICENSE-THIRD-PARTY.md` and the in-app credits line in Settings still resolves to a real source.
- **Ask first**: introducing a build tool (Vite, webpack, Rollup, etc.); adding sample packs from a NEW source (must be MIT/CC0/permissive, added to `LICENSE-THIRD-PARTY.md`, and surfaced in the Settings credits line if it's the new canonical source); adding any production dependency (the project is currently dependency-free in prod); relaxing the CSP in `vercel.json`.
- **Never**: hand-author per-lesson JSON; hardcode visible English/Spanish strings; change the `Storage` schema without bumping the `:v1` version key; commit samples without a `LICENSE-THIRD-PARTY.md` entry; commit `node_modules/`, `.vercel/`, or any `.env` file.

## Gotchas

- **The PRNG seed is part of the contract.** Default `"typing-tutorial-v1"` in `generator.js`. Changing it reshuffles every drill — do it only when you intentionally want a new sequence.
- **`AudioContext` requires a user gesture.** `SoundEngine` lazily creates the context on the first `playKeyPress()` call (always inside a real keydown). Keep that pattern; do not create the context eagerly.
- **Sample packs load asynchronously after the first keypress.** `SamplePackProfile.prepare()` kicks off `fetch + decodeAudioData` in the background; until the buffers resolve, `play()` is a silent no-op. The first 1–2 keystrokes after switching profiles can therefore be silent — this is expected, not a bug.
- **The keyboard handler is global** — `document.addEventListener` in `App.#handleKeydown`. It stands down inside form controls and while any of the three modals is open. Add new shortcuts there, not via ad-hoc listeners. The only modifier shortcut is Cmd/Ctrl+L for the lessons modal, and it is checked **after** the modal-open guards so it cannot stack dialogs.
- **Backspace rolls back accuracy.** `TypingSession.#handleBackspace` calls `Statistics.undoCorrect/undoIncorrect` and emits `CHARACTER_UNDONE`, which `App` forwards to the active `TestSession`. Anything new that records keystrokes must also expose an undo path — otherwise stats will drift after backspaces.
- **Completion overlay contract**: Enter/Space → next, R/Backspace → retry, Escape → dismiss. The "Next" button is autofocused. Match this when adding new completion-state actions.
- **Test mode contract**: `App.#startTest` always calls `#cancelInFlightTest()` first so a previous tick timer / session can never leak. The completion jingle plays only on natural timer expiry — manual *Stop* is silent. Test results: Enter/Space/Escape → dismiss (returns to last lesson), R/Backspace → restart with the same duration.
- **Profile IDs match kbsim source recordings.** Don't rename them away from the actual switch (`cream`, `alpaca`, `mxBrown`, `blueAlps`, `holyPanda`, `mxBlue`, `topre`) without also moving the folders and updating both locale labels and `LICENSE-THIRD-PARTY.md`. `normalizeSoundProfileId` falls back to the default (`cream`) for unknown IDs, which keeps old exports loadable.
- **No build step on purpose.** Import paths are written for native ESM. Adding a bundler will break paths and is out of scope unless explicitly requested.
