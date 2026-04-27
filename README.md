# Typing Tutorial

A progressive typing tutor that takes you from the home row to full paragraphs across **620 procedurally-generated lessons** — no ads, no accounts, no telemetry, no build step.

Vanilla HTML + CSS + ES-module JavaScript. Runs anywhere a static file server runs.

## Features

- **620 lessons across 12 stages** — home row → top → bottom → all letters → capitals → numbers → symbols → bigrams → words → phrases → sentences → paragraphs. Lesson content is regenerated deterministically from a seed, so progress is reproducible.
- **10 keyboard layouts** — QWERTY (US), US International, English (UK), Spanish, French (AZERTY), German (QWERTZ), Dvorak, Colemak, Colemak-DH, Workman. The pedagogy stays identical; only the layout-dependent drills (home/top/bottom rows, number row, all-letters set) change.
- **Timed typing test** — 15s / 30s / 60s / 120s presets plus free mode. Texts auto-advance until the timer expires.
- **7 mechanical-switch sound packs** + 3 synth fallbacks. Switch packs are real sample packs from kbsim (NovelKeys Cream, Alpaca, Cherry MX Brown, Blue Alps, Holy Panda, Cherry MX Blue, Topre).
- **English / Spanish UI** — every visible string is keyed through a flat-dictionary i18n layer.
- **Dark / light theme** with a single keyboard toggle.
- **Local-first progress** — stored in `localStorage` under `typing-tutorial:state:v1`. JSON export / import so you can move it between devices.
- **Strict CSP** — `default-src 'self'`, no `unsafe-inline`, no `unsafe-eval`. Production-ready static deploy on Vercel.
- **Zero production dependencies.**

## Quick start

```bash
npm start
# opens at http://localhost:3000
```

Anything that serves the project root over HTTP works (the only dev dependency is `serve`, invoked via `npx`).

## Verifying

There is no test runner, linter, or typechecker. The verification contract is:

```bash
# 1. Every JS file parses
for f in $(find src -name '*.js'); do node --check "$f" || echo FAIL; done

# 2. Curriculum builds and contains >= 620 lessons
node --input-type=module -e \
  "import('./src/curriculum/index.js').then(({buildCurriculum}) => console.log(buildCurriculum().totalLessons))"

# 3. Open the app in a real browser and exercise both the lesson flow and the typing test.
#    Sounds and animations are only verifiable visually.
```

## Architecture

```
index.html                       UI scaffold (data-component / data-bind / data-action / data-i18n)
src/main.js                      bootstrap
src/app/App.js                   orchestrator — owns the global keydown handler and mode switching
src/core/
  TypingSession.js               per-lesson typing state + events
  TestSession.js                 timed-test counters
  Statistics.js                  WPM / accuracy with backspace undo
  Storage.js                     localStorage state + JSON import/export
  EventBus.js                    tiny pub/sub
  typingMath.js                  pure WPM / accuracy / time formatters
src/curriculum/
  index.js                       public re-exports
  stages.js                      stage definitions + lesson counts
  generator.js                   builds 620 annotated lessons from stages + corpus + layout
  corpus.js                      bigrams, words, phrases, sentences, paragraphs
  text-generators.js             repetition / alternation / mixed / bigram / word / capital builders
  testCorpus.js                  free-mode test text pool
  prng.js                        seeded PRNG
  keyboard-layout.js             KeyboardLayout class — derives base-key map, row index, all-letter set
  layouts/                       one file per layout + index/registry + helpers
src/audio/
  SoundEngine.js                 lazy AudioContext, master gain, profile delegation
  profiles/SamplePackProfile.js  fetch + decodeAudioData of press-{0..4}.mp3 with randomized rate + gain
  profiles/SynthClickProfile.js  legacy synth profiles (clicky / soft / typewriter)
src/i18n/                        flat-dictionary translator + en/es locales (must stay in parity)
src/ui/                          views — TypingView, KeyboardView, StatsView, modals, completion overlays
src/styles/                      modular CSS; tokens.css holds the design system
audio/switches/{id}/             press-{0..4}.mp3 sample packs per switch profile
```

See [AGENTS.md](AGENTS.md) for the full developer guide (boundaries, gotchas, code style, "always / ask first / never" rules).

## Adding a keyboard layout

1. Create `src/curriculum/layouts/<id>.js` exporting a `new KeyboardLayout({ id, labelKey, rows, introductionGroups })`.
2. Register it in `src/curriculum/layouts/index.js`.
3. Add a label key under `settings.keyboard.layout.<id>` to **both** `src/i18n/locales/en.js` and `src/i18n/locales/es.js`.
4. Run the curriculum verify command — total must stay at 620.

## Adding lessons

1. New stage → add a `STAGE_*` constant + entry in `stages.js`, a `build*Stage` function in `generator.js`, then call it from `buildCurriculum`.
2. New word/phrase pool → extend `corpus.js`; reference it from the relevant `build*Stage`.
3. New lesson title → add a key under `lesson.*` to both locales.
4. Verify the curriculum total stays >= 620.

## Deploy

```bash
npx vercel
```

`vercel.json` enforces the CSP and content-type headers.

## Credits

- **Switch sounds** — [kbsim](https://github.com/tplai/kbsim) by Thomas Lai (MIT).
- **Literary corpus** — public-domain excerpts.

Full attribution and license texts: [LICENSE-THIRD-PARTY.md](LICENSE-THIRD-PARTY.md).

## License

Source code: see repository. Bundled third-party assets: see [LICENSE-THIRD-PARTY.md](LICENSE-THIRD-PARTY.md).
