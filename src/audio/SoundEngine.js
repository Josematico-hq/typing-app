import { createSoundProfile, normalizeSoundProfileId } from "./profiles/index.js";

const TINY_GAIN = 0.0001;
const VOLUME_MIN = 0;
const VOLUME_MAX = 1;
const DEFAULT_VOLUME = 0.85;

const ERROR_NOISE_BUFFER_DURATION_SECONDS = 0.12;
const ERROR_NOISE_FREQUENCY_HZ = 320;
const ERROR_NOISE_Q = 6;
const ERROR_NOISE_GAIN = 0.28;
const ERROR_NOISE_ATTACK_SECONDS = 0.001;
const ERROR_NOISE_DECAY_SECONDS = 0.12;
const ERROR_BODY_FREQUENCY_HZ = 110;
const ERROR_BODY_GAIN = 0.16;
const ERROR_BODY_ATTACK_SECONDS = 0.003;
const ERROR_BODY_DECAY_SECONDS = 0.12;

const COMPLETION_FREQUENCIES_HZ = [523.25, 659.25, 783.99, 1046.5];
const COMPLETION_NOTE_GAIN = 0.09;
const COMPLETION_NOTE_ATTACK_SECONDS = 0.01;
const COMPLETION_NOTE_DECAY_SECONDS = 0.18;
const COMPLETION_NOTE_GAP_SECONDS = 0.085;

const FILTER_TYPE_BANDPASS = "bandpass";

const clampVolume = (value) => Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, value));

export class SoundEngine {
  #audioContext = null;
  #masterGain = null;
  #errorNoiseBuffer = null;
  #enabled;
  #volume;
  #profileId;
  #profile;

  constructor({ enabled = true, volume = DEFAULT_VOLUME, profileId } = {}) {
    this.#enabled = enabled;
    this.#volume = clampVolume(volume);
    this.#profileId = normalizeSoundProfileId(profileId);
    this.#profile = createSoundProfile(this.#profileId);
  }

  setEnabled(enabled) {
    this.#enabled = enabled;
  }

  isEnabled() {
    return this.#enabled;
  }

  setVolume(volume) {
    this.#volume = clampVolume(volume);
    if (this.#masterGain) this.#masterGain.gain.value = this.#volume;
  }

  setProfile(profileId) {
    const nextId = normalizeSoundProfileId(profileId);
    if (nextId === this.#profileId) return;
    this.#profileId = nextId;
    this.#profile = createSoundProfile(nextId);
    if (this.#audioContext) this.#profile.prepare(this.#audioContext);
  }

  playKeyPress() {
    if (!this.#prepareForPlayback()) return;
    this.#profile.play({ audioContext: this.#audioContext, destination: this.#masterGain });
  }

  playError() {
    if (!this.#prepareForPlayback()) return;
    const startTime = this.#audioContext.currentTime;

    this.#playFilteredNoise(startTime, {
      filterType: FILTER_TYPE_BANDPASS,
      frequency: ERROR_NOISE_FREQUENCY_HZ,
      q: ERROR_NOISE_Q,
      gain: ERROR_NOISE_GAIN,
      attackSeconds: ERROR_NOISE_ATTACK_SECONDS,
      decaySeconds: ERROR_NOISE_DECAY_SECONDS,
    });

    this.#playOscillator(startTime, {
      type: "sine",
      frequency: ERROR_BODY_FREQUENCY_HZ,
      gain: ERROR_BODY_GAIN,
      attackSeconds: ERROR_BODY_ATTACK_SECONDS,
      decaySeconds: ERROR_BODY_DECAY_SECONDS,
    });
  }

  playCompletion() {
    if (!this.#prepareForPlayback()) return;
    const baseTime = this.#audioContext.currentTime;

    COMPLETION_FREQUENCIES_HZ.forEach((frequency, index) => {
      this.#playOscillator(baseTime + index * COMPLETION_NOTE_GAP_SECONDS, {
        type: "sine",
        frequency,
        gain: COMPLETION_NOTE_GAIN,
        attackSeconds: COMPLETION_NOTE_ATTACK_SECONDS,
        decaySeconds: COMPLETION_NOTE_DECAY_SECONDS,
      });
    });
  }

  #prepareForPlayback() {
    if (!this.#enabled) return false;
    this.#ensureContext();
    if (!this.#audioContext) return false;
    this.#wakeContext();
    return true;
  }

  #ensureContext() {
    if (this.#audioContext) return;
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return;
    this.#audioContext = new AudioContextClass();
    this.#masterGain = this.#audioContext.createGain();
    this.#masterGain.gain.value = this.#volume;
    this.#masterGain.connect(this.#audioContext.destination);
    this.#errorNoiseBuffer = this.#createErrorNoiseBuffer();
    this.#profile.prepare(this.#audioContext);
  }

  #wakeContext() {
    if (this.#audioContext?.state === "suspended") {
      this.#audioContext.resume();
    }
  }

  #createErrorNoiseBuffer() {
    const sampleRate = this.#audioContext.sampleRate;
    const length = Math.floor(sampleRate * ERROR_NOISE_BUFFER_DURATION_SECONDS);
    const buffer = this.#audioContext.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  #scheduleEnvelope(gainNode, startTime, peakGain, attackSeconds, decaySeconds) {
    const peakTime = startTime + attackSeconds;
    const endTime = peakTime + decaySeconds;
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, peakTime);
    gainNode.gain.exponentialRampToValueAtTime(TINY_GAIN, endTime);
    return endTime;
  }

  #playFilteredNoise(startTime, { filterType, frequency, q, gain, attackSeconds, decaySeconds }) {
    const source = this.#audioContext.createBufferSource();
    source.buffer = this.#errorNoiseBuffer;
    const filter = this.#audioContext.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gainNode = this.#audioContext.createGain();
    const endTime = this.#scheduleEnvelope(gainNode, startTime, gain, attackSeconds, decaySeconds);
    source.connect(filter).connect(gainNode).connect(this.#masterGain);
    source.start(startTime);
    source.stop(endTime);
    return endTime;
  }

  #playOscillator(startTime, { type, frequency, gain, attackSeconds, decaySeconds }) {
    const oscillator = this.#audioContext.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const gainNode = this.#audioContext.createGain();
    const endTime = this.#scheduleEnvelope(gainNode, startTime, gain, attackSeconds, decaySeconds);
    oscillator.connect(gainNode).connect(this.#masterGain);
    oscillator.start(startTime);
    oscillator.stop(endTime);
    return endTime;
  }
}
