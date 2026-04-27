import { createElement, setBindingText } from "./dom.js";

const VOLUME_SLIDER_MIN = 0;
const VOLUME_SLIDER_MAX = 100;
const VOLUME_TO_PERCENT = 100;
const VOLUME_FROM_PERCENT = 1 / 100;
const PROGRESS_PERCENT_BASE = 100;

const buildOption = (id, label, isSelected) => {
  return createElement("option", {
    text: label,
    attrs: { value: id, selected: isSelected ? "selected" : null },
  });
};

const formatVolumeLabel = (volume) =>
  `${Math.round(volume * VOLUME_TO_PERCENT)}%`;

const calculatePercent = (completed, total) => {
  if (total <= 0) return 0;
  return Math.min(
    PROGRESS_PERCENT_BASE,
    Math.max(0, Math.round((completed / total) * PROGRESS_PERCENT_BASE)),
  );
};

const renderSelectOptions = (selectElement, definitions, currentId, i18n) => {
  selectElement.innerHTML = "";
  for (const definition of definitions) {
    const option = buildOption(
      definition.id,
      i18n.translate(definition.labelKey),
      definition.id === currentId,
    );
    selectElement.appendChild(option);
  }
  selectElement.value = currentId;
};

export class SettingsModalView {
  #dialog;
  #profileSelect;
  #layoutSelect;
  #volumeSlider;
  #volumeValue;
  #progressBar;
  #onProfileChange;
  #onVolumeChange;
  #onLayoutChange;

  constructor(dialog, { onProfileChange, onVolumeChange, onLayoutChange }) {
    this.#dialog = dialog;
    this.#profileSelect = dialog.querySelector('[data-bind="settings.profile"]');
    this.#layoutSelect = dialog.querySelector('[data-bind="settings.layout"]');
    this.#volumeSlider = dialog.querySelector('[data-bind="settings.volume"]');
    this.#volumeValue = dialog.querySelector('[data-bind="settings.volumeValue"]');
    this.#progressBar = dialog.querySelector('[data-bind="settings.progress.bar"]');
    this.#onProfileChange = onProfileChange;
    this.#onVolumeChange = onVolumeChange;
    this.#onLayoutChange = onLayoutChange;
    this.#bindControls();
  }

  render({
    profileDefinitions,
    currentProfileId,
    currentVolume,
    layoutDefinitions,
    currentLayoutId,
    completedLessons,
    totalLessons,
    i18n,
  }) {
    renderSelectOptions(this.#profileSelect, profileDefinitions, currentProfileId, i18n);
    renderSelectOptions(this.#layoutSelect, layoutDefinitions, currentLayoutId, i18n);
    this.#renderVolume(currentVolume);
    this.#renderProgress(completedLessons, totalLessons, i18n);
  }

  open() {
    if (typeof this.#dialog.showModal === "function") {
      this.#dialog.showModal();
    } else {
      this.#dialog.setAttribute("open", "");
    }
    this.#profileSelect.focus();
  }

  close() {
    if (typeof this.#dialog.close === "function") {
      this.#dialog.close();
    } else {
      this.#dialog.removeAttribute("open");
    }
  }

  isOpen() {
    return this.#dialog.hasAttribute("open");
  }

  #bindControls() {
    this.#profileSelect.addEventListener("change", (event) => {
      this.#onProfileChange(event.target.value);
    });
    this.#layoutSelect.addEventListener("change", (event) => {
      this.#onLayoutChange(event.target.value);
    });
    this.#volumeSlider.addEventListener("input", (event) => {
      const volume = Number(event.target.value) * VOLUME_FROM_PERCENT;
      this.#volumeValue.textContent = formatVolumeLabel(volume);
      this.#onVolumeChange(volume);
    });
  }

  #renderVolume(volume) {
    this.#volumeSlider.min = String(VOLUME_SLIDER_MIN);
    this.#volumeSlider.max = String(VOLUME_SLIDER_MAX);
    this.#volumeSlider.value = String(Math.round(volume * VOLUME_TO_PERCENT));
    this.#volumeValue.textContent = formatVolumeLabel(volume);
  }

  #renderProgress(completedLessons, totalLessons, i18n) {
    const percent = calculatePercent(completedLessons, totalLessons);
    setBindingText(
      this.#dialog,
      "settings.progress.count",
      i18n.translate("settings.progress.count", {
        completed: completedLessons,
        total: totalLessons,
      }),
    );
    setBindingText(
      this.#dialog,
      "settings.progress.percent",
      i18n.translate("settings.progress.percent", { percent }),
    );
    this.#progressBar.style.width = `${percent}%`;
  }
}
